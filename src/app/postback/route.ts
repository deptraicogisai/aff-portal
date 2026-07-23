import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { resolvePayoutRevenue } from "@/lib/tracking";

/**
 * S2S postback endpoint (HasOffers-style)
 * GET /postback?transaction_id=...&amount=...
 * Also supports: offer_id + affiliate_id for cookieless conversion
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const transactionId = searchParams.get("transaction_id") || searchParams.get("click_id");
  const amountParam = searchParams.get("amount") || searchParams.get("sale_amount");
  const saleAmount = amountParam ? parseFloat(amountParam) : null;
  const statusParam = (searchParams.get("status") || "approved").toUpperCase();

  let click = null;
  if (transactionId) {
    click = await prisma.click.findUnique({
      where: { transactionId },
      include: { offer: true },
    });
  }

  let offerId = click?.offerId || searchParams.get("offer_id");
  let affiliateId = click?.affiliateId || searchParams.get("affiliate_id");

  if (!offerId || !affiliateId) {
    return NextResponse.json(
      { status: 0, error: "transaction_id or offer_id+affiliate_id required" },
      { status: 400 }
    );
  }

  const offer = click?.offer || (await prisma.offer.findUnique({ where: { id: offerId } }));
  if (!offer || offer.status !== "ACTIVE") {
    return NextResponse.json({ status: 0, error: "Offer not found or inactive" }, { status: 404 });
  }

  // Cap checks
  if (offer.conversionCap != null) {
    const total = await prisma.conversion.count({
      where: { offerId: offer.id, status: "APPROVED" },
    });
    if (total >= offer.conversionCap) {
      return NextResponse.json({ status: 0, error: "Conversion cap reached" }, { status: 429 });
    }
  }

  if (offer.dailyConversionCap != null) {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const daily = await prisma.conversion.count({
      where: {
        offerId: offer.id,
        status: "APPROVED",
        createdAt: { gte: start },
      },
    });
    if (daily >= offer.dailyConversionCap) {
      return NextResponse.json({ status: 0, error: "Daily conversion cap reached" }, { status: 429 });
    }
  }

  // Duplicate click conversion guard
  if (click) {
    const existing = await prisma.conversion.findFirst({
      where: { clickId: click.id, status: { not: "REJECTED" } },
    });
    if (existing) {
      return NextResponse.json({
        status: 1,
        message: "Conversion already exists",
        event_id: existing.eventId,
      });
    }
  }

  const access = await prisma.affiliateOffer.findUnique({
    where: {
      affiliateId_offerId: { affiliateId, offerId: offer.id },
    },
  });

  const { payout, revenue } = resolvePayoutRevenue(offer, access, saleAmount);

  const status =
    statusParam === "PENDING" || statusParam === "REJECTED"
      ? statusParam
      : "APPROVED";

  const conversion = await prisma.conversion.create({
    data: {
      clickId: click?.id,
      offerId: offer.id,
      affiliateId,
      status,
      payout: status === "APPROVED" ? payout : 0,
      revenue: status === "APPROVED" ? revenue : 0,
      saleAmount: saleAmount ?? undefined,
      ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
      userAgent: req.headers.get("user-agent"),
      sub1: click?.sub1 || searchParams.get("sub1") || undefined,
      sub2: click?.sub2 || searchParams.get("sub2") || undefined,
      sub3: click?.sub3 || searchParams.get("sub3") || undefined,
      sub4: click?.sub4 || searchParams.get("sub4") || undefined,
      sub5: click?.sub5 || searchParams.get("sub5") || undefined,
      country: click?.country || undefined,
    },
  });

  return NextResponse.json({
    status: 1,
    event_id: conversion.eventId,
    payout: conversion.payout,
    revenue: conversion.revenue,
  });
}
