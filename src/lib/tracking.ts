import { prisma } from "@/lib/db";
import { nanoid } from "nanoid";
import type { AffiliateOffer, Offer } from "@prisma/client";

export function replaceMacros(
  url: string,
  params: Record<string, string | undefined>
) {
  let result = url;
  for (const [key, value] of Object.entries(params)) {
    result = result.replaceAll(`{${key}}`, encodeURIComponent(value ?? ""));
  }
  // strip leftover unknown macros
  result = result.replace(/\{[a-z0-9_]+\}/gi, "");
  return result;
}

export async function canAffiliateRunOffer(
  affiliateId: string,
  offer: Offer
): Promise<{ ok: boolean; access?: AffiliateOffer; reason?: string }> {
  if (offer.status !== "ACTIVE") {
    return { ok: false, reason: "Offer is not active" };
  }

  const access = await prisma.affiliateOffer.findUnique({
    where: {
      affiliateId_offerId: { affiliateId, offerId: offer.id },
    },
  });

  if (access?.status === "BLOCKED") {
    return { ok: false, reason: "Affiliate blocked from offer" };
  }

  if (offer.requireApproval || !offer.isPublic) {
    if (!access || access.status !== "APPROVED") {
      return { ok: false, reason: "Affiliate not approved for offer" };
    }
  }

  if (access?.status === "REJECTED") {
    return { ok: false, reason: "Affiliate rejected for offer" };
  }

  return { ok: true, access: access ?? undefined };
}

export function resolvePayoutRevenue(
  offer: Offer,
  access?: AffiliateOffer | null,
  saleAmount?: number | null
) {
  let payout = access?.customPayout ?? offer.defaultPayout;
  let revenue = access?.customRevenue ?? offer.defaultRevenue;

  if (offer.payoutType === "CPS" && saleAmount != null) {
    payout = (saleAmount * payout) / 100;
    revenue = (saleAmount * revenue) / 100;
  }

  return { payout, revenue };
}

export async function recordClick(input: {
  offerId: string;
  affiliateId: string;
  ip?: string | null;
  userAgent?: string | null;
  referer?: string | null;
  country?: string | null;
  sub1?: string | null;
  sub2?: string | null;
  sub3?: string | null;
  sub4?: string | null;
  sub5?: string | null;
}) {
  const transactionId = `txn_${nanoid(16)}`;
  return prisma.click.create({
    data: {
      transactionId,
      offerId: input.offerId,
      affiliateId: input.affiliateId,
      ip: input.ip ?? undefined,
      userAgent: input.userAgent ?? undefined,
      referer: input.referer ?? undefined,
      country: input.country ?? undefined,
      sub1: input.sub1 ?? undefined,
      sub2: input.sub2 ?? undefined,
      sub3: input.sub3 ?? undefined,
      sub4: input.sub4 ?? undefined,
      sub5: input.sub5 ?? undefined,
    },
  });
}

export function buildTrackingLink(
  baseUrl: string,
  offerId: string,
  affiliateId: string,
  extras?: Record<string, string>
) {
  const url = new URL("/click", baseUrl.startsWith("http") ? baseUrl : `http://${baseUrl}`);
  url.searchParams.set("offer_id", offerId);
  url.searchParams.set("affiliate_id", affiliateId);
  if (extras) {
    for (const [k, v] of Object.entries(extras)) {
      if (v) url.searchParams.set(k, v);
    }
  }
  return url.toString();
}

export async function getDashboardStats(filter?: {
  affiliateId?: string;
  advertiserId?: string;
}) {
  const clickWhere = filter?.affiliateId
    ? { affiliateId: filter.affiliateId }
    : filter?.advertiserId
      ? { offer: { advertiserId: filter.advertiserId } }
      : {};

  const conversionWhere = filter?.affiliateId
    ? { affiliateId: filter.affiliateId, status: "APPROVED" as const }
    : filter?.advertiserId
      ? { offer: { advertiserId: filter.advertiserId }, status: "APPROVED" as const }
      : { status: "APPROVED" as const };

  const [clicks, conversions, aggregates, offerCount, affiliateCount, advertiserCount] =
    await Promise.all([
      prisma.click.count({ where: clickWhere }),
      prisma.conversion.count({ where: conversionWhere }),
      prisma.conversion.aggregate({
        where: conversionWhere,
        _sum: { payout: true, revenue: true },
      }),
      filter?.affiliateId
        ? prisma.affiliateOffer.count({
            where: { affiliateId: filter.affiliateId, status: "APPROVED" },
          })
        : filter?.advertiserId
          ? prisma.offer.count({ where: { advertiserId: filter.advertiserId } })
          : prisma.offer.count({ where: { status: "ACTIVE" } }),
      filter?.affiliateId ? Promise.resolve(1) : prisma.affiliate.count(),
      filter?.advertiserId ? Promise.resolve(1) : prisma.advertiser.count(),
    ]);

  const revenue = aggregates._sum.revenue ?? 0;
  const payout = aggregates._sum.payout ?? 0;

  return {
    clicks,
    conversions,
    revenue,
    payout,
    profit: revenue - payout,
    offerCount,
    affiliateCount,
    advertiserCount,
    cr: clicks > 0 ? (conversions / clicks) * 100 : 0,
  };
}
