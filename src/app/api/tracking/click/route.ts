import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  canAffiliateRunOffer,
  recordClick,
  replaceMacros,
} from "@/lib/tracking";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const offerId = searchParams.get("offer_id");
  const affiliateId = searchParams.get("affiliate_id");

  if (!offerId || !affiliateId) {
    return NextResponse.json(
      { error: "offer_id and affiliate_id are required" },
      { status: 400 }
    );
  }

  const offer = await prisma.offer.findUnique({ where: { id: offerId } });
  if (!offer) {
    return NextResponse.json({ error: "Offer not found" }, { status: 404 });
  }

  const affiliate = await prisma.affiliate.findUnique({
    where: { id: affiliateId },
  });
  if (!affiliate || affiliate.status !== "ACTIVE") {
    return NextResponse.json({ error: "Affiliate not found" }, { status: 404 });
  }

  const access = await canAffiliateRunOffer(affiliateId, offer);
  if (!access.ok) {
    return NextResponse.json({ error: access.reason }, { status: 403 });
  }

  const click = await recordClick({
    offerId,
    affiliateId,
    ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1",
    userAgent: req.headers.get("user-agent"),
    referer: req.headers.get("referer"),
    sub1: searchParams.get("sub1"),
    sub2: searchParams.get("sub2"),
    sub3: searchParams.get("sub3"),
    sub4: searchParams.get("sub4"),
    sub5: searchParams.get("sub5"),
  });

  const destination = replaceMacros(offer.offerUrl, {
    transaction_id: click.transactionId,
    affiliate_id: affiliateId,
    offer_id: offerId,
    sub1: searchParams.get("sub1") || "",
    sub2: searchParams.get("sub2") || "",
    sub3: searchParams.get("sub3") || "",
    sub4: searchParams.get("sub4") || "",
    sub5: searchParams.get("sub5") || "",
  });

  return NextResponse.redirect(destination, 302);
}
