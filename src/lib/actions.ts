"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import type { ApprovalStatus, ConversionStatus, OfferStatus, PayoutType } from "@prisma/client";

export async function createOffer(formData: FormData) {
  await requireSession(["NETWORK"]);
  const name = String(formData.get("name") || "");
  const advertiserId = String(formData.get("advertiserId") || "");
  const offerUrl = String(formData.get("offerUrl") || "");
  if (!name || !advertiserId || !offerUrl) throw new Error("Missing required fields");

  await prisma.offer.create({
    data: {
      name,
      description: String(formData.get("description") || "") || null,
      advertiserId,
      offerUrl,
      previewUrl: String(formData.get("previewUrl") || "") || null,
      payoutType: (String(formData.get("payoutType") || "CPA") as PayoutType),
      defaultPayout: parseFloat(String(formData.get("defaultPayout") || "0")),
      defaultRevenue: parseFloat(String(formData.get("defaultRevenue") || "0")),
      status: (String(formData.get("status") || "ACTIVE") as OfferStatus),
      countries: String(formData.get("countries") || ""),
      requireApproval: formData.get("requireApproval") === "on",
      isPublic: formData.get("isPublic") !== "off",
      conversionCap: formData.get("conversionCap")
        ? parseInt(String(formData.get("conversionCap")), 10)
        : null,
      dailyConversionCap: formData.get("dailyConversionCap")
        ? parseInt(String(formData.get("dailyConversionCap")), 10)
        : null,
    },
  });

  revalidatePath("/network/offers");
}

export async function updateOfferStatus(offerId: string, status: OfferStatus) {
  await requireSession(["NETWORK"]);
  await prisma.offer.update({ where: { id: offerId }, data: { status } });
  revalidatePath("/network/offers");
}

export async function createAffiliate(formData: FormData) {
  await requireSession(["NETWORK"]);
  const name = String(formData.get("name") || "");
  const email = String(formData.get("email") || "").toLowerCase();
  if (!name || !email) throw new Error("Missing fields");

  await prisma.affiliate.create({
    data: {
      name,
      email,
      company: String(formData.get("company") || "") || null,
      tier: String(formData.get("tier") || "default"),
      status: "ACTIVE",
    },
  });
  revalidatePath("/network/affiliates");
}

export async function createAdvertiser(formData: FormData) {
  await requireSession(["NETWORK"]);
  const name = String(formData.get("name") || "");
  const email = String(formData.get("email") || "").toLowerCase();
  if (!name || !email) throw new Error("Missing fields");

  await prisma.advertiser.create({
    data: {
      name,
      email,
      company: String(formData.get("company") || "") || null,
      status: "ACTIVE",
    },
  });
  revalidatePath("/network/advertisers");
}

export async function setAffiliateOfferAccess(
  affiliateId: string,
  offerId: string,
  status: ApprovalStatus
) {
  await requireSession(["NETWORK"]);
  await prisma.affiliateOffer.upsert({
    where: { affiliateId_offerId: { affiliateId, offerId } },
    create: { affiliateId, offerId, status },
    update: { status },
  });
  revalidatePath("/network/offers");
  revalidatePath("/affiliate/offers");
}

export async function updateConversionStatus(
  conversionId: string,
  status: ConversionStatus
) {
  await requireSession(["NETWORK"]);
  const conversion = await prisma.conversion.findUnique({
    where: { id: conversionId },
    include: { offer: true, affiliate: true },
  });
  if (!conversion) throw new Error("Not found");

  let payout = conversion.payout;
  let revenue = conversion.revenue;

  if (status === "APPROVED" && conversion.status !== "APPROVED") {
    const access = await prisma.affiliateOffer.findUnique({
      where: {
        affiliateId_offerId: {
          affiliateId: conversion.affiliateId,
          offerId: conversion.offerId,
        },
      },
    });
    payout = access?.customPayout ?? conversion.offer.defaultPayout;
    revenue = access?.customRevenue ?? conversion.offer.defaultRevenue;
    if (conversion.offer.payoutType === "CPS" && conversion.saleAmount != null) {
      payout = (conversion.saleAmount * payout) / 100;
      revenue = (conversion.saleAmount * revenue) / 100;
    }
  }

  if (status === "REJECTED" || status === "PENDING") {
    payout = 0;
    revenue = 0;
  }

  await prisma.conversion.update({
    where: { id: conversionId },
    data: { status, payout, revenue },
  });

  revalidatePath("/network/conversions");
  revalidatePath("/affiliate/conversions");
}

export async function applyToOffer(offerId: string) {
  const session = await requireSession(["AFFILIATE"]);
  if (!session.affiliateId) throw new Error("No affiliate account");

  await prisma.affiliateOffer.upsert({
    where: {
      affiliateId_offerId: {
        affiliateId: session.affiliateId,
        offerId,
      },
    },
    create: {
      affiliateId: session.affiliateId,
      offerId,
      status: "PENDING",
    },
    update: {},
  });

  revalidatePath("/affiliate/offers");
}

export async function updateNetworkSettings(formData: FormData) {
  await requireSession(["NETWORK"]);
  await prisma.networkSetting.upsert({
    where: { id: "default" },
    create: {
      id: "default",
      networkName: String(formData.get("networkName") || "AffNetwork"),
      brandEmail: String(formData.get("brandEmail") || ""),
      trackingDomain: String(formData.get("trackingDomain") || "localhost:3000"),
    },
    update: {
      networkName: String(formData.get("networkName") || "AffNetwork"),
      brandEmail: String(formData.get("brandEmail") || ""),
      trackingDomain: String(formData.get("trackingDomain") || "localhost:3000"),
    },
  });
  revalidatePath("/network/settings");
}
