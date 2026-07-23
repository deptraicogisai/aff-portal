import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { setAffiliateOfferAccess } from "@/lib/actions";
import { buildTrackingLink } from "@/lib/tracking";
import { Card, CardHeader, StatCard } from "@/components/ui/card";
import { DataTable, Td } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatMoney, formatNumber } from "@/lib/utils";

export default async function OfferDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const offer = await prisma.offer.findUnique({
    where: { id },
    include: {
      advertiser: true,
      affiliateAccess: { include: { affiliate: true } },
      _count: { select: { clicks: true, conversions: true } },
    },
  });
  if (!offer) notFound();

  const settings = await prisma.networkSetting.findUnique({
    where: { id: "default" },
  });
  const base =
    process.env.TRACKING_BASE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    `http://${settings?.trackingDomain || "localhost:3000"}`;

  const affiliates = await prisma.affiliate.findMany({
    where: { status: "ACTIVE" },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <Link href="/network/offers" className="text-sm text-muted hover:text-primary">
          ← Offers
        </Link>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight">
              {offer.name}
            </h2>
            <p className="text-sm text-muted">
              {offer.advertiser.name} · {offer.payoutType}
            </p>
          </div>
          <Badge status={offer.status}>{offer.status}</Badge>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Clicks" value={formatNumber(offer._count.clicks)} />
        <StatCard
          label="Conversions"
          value={formatNumber(offer._count.conversions)}
          tone="success"
        />
        <StatCard
          label="Default payout / revenue"
          value={
            offer.payoutType === "CPS"
              ? `${offer.defaultPayout}% / ${offer.defaultRevenue}%`
              : `${formatMoney(offer.defaultPayout)} / ${formatMoney(offer.defaultRevenue)}`
          }
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Offer settings" />
          <dl className="space-y-3 p-5 text-sm">
            <div>
              <dt className="text-muted">Offer URL</dt>
              <dd className="mt-1 break-all font-mono text-xs">{offer.offerUrl}</dd>
            </div>
            <div>
              <dt className="text-muted">Countries</dt>
              <dd className="mt-1">{offer.countries || "All"}</dd>
            </div>
            <div>
              <dt className="text-muted">Caps</dt>
              <dd className="mt-1">
                Total: {offer.conversionCap ?? "∞"} · Daily:{" "}
                {offer.dailyConversionCap ?? "∞"}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Access</dt>
              <dd className="mt-1">
                {offer.isPublic ? "Public" : "Private"}
                {offer.requireApproval ? " · Approval required" : ""}
              </dd>
            </div>
            {offer.description ? (
              <div>
                <dt className="text-muted">Description</dt>
                <dd className="mt-1">{offer.description}</dd>
              </div>
            ) : null}
          </dl>
        </Card>

        <Card>
          <CardHeader
            title="Sample tracking link"
            description="Replace affiliate_id with a real affiliate"
          />
          <div className="p-5">
            <code className="block break-all rounded-lg bg-muted-bg p-3 font-mono text-xs">
              {buildTrackingLink(base, offer.id, "{affiliate_id}")}
            </code>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Affiliate access"
          description="Approve, reject, or block affiliates for this offer"
        />
        <DataTable
          columns={["Affiliate", "Status", "Custom payout", "Tracking link", "Actions"]}
          empty={affiliates.length === 0}
        >
          {affiliates.map((aff) => {
            const access = offer.affiliateAccess.find(
              (a) => a.affiliateId === aff.id
            );
            const status = access?.status || (offer.requireApproval ? "—" : "OPEN");
            return (
              <tr key={aff.id} className="hover:bg-muted-bg/40">
                <Td>
                  <div className="font-medium">{aff.name}</div>
                  <div className="text-xs text-muted">{aff.email}</div>
                </Td>
                <Td>
                  {status === "OPEN" ? (
                    <Badge>OPEN</Badge>
                  ) : (
                    <Badge status={String(status)}>{String(status)}</Badge>
                  )}
                </Td>
                <Td>
                  {access?.customPayout != null
                    ? formatMoney(access.customPayout)
                    : "—"}
                </Td>
                <Td className="max-w-[220px]">
                  <code className="block truncate font-mono text-[11px] text-muted">
                    {buildTrackingLink(base, offer.id, aff.id)}
                  </code>
                </Td>
                <Td>
                  <div className="flex flex-wrap gap-1">
                    <form
                      action={async () => {
                        "use server";
                        await setAffiliateOfferAccess(aff.id, offer.id, "APPROVED");
                      }}
                    >
                      <Button size="sm" variant="outline" type="submit">
                        Approve
                      </Button>
                    </form>
                    <form
                      action={async () => {
                        "use server";
                        await setAffiliateOfferAccess(aff.id, offer.id, "BLOCKED");
                      }}
                    >
                      <Button size="sm" variant="ghost" type="submit">
                        Block
                      </Button>
                    </form>
                  </div>
                </Td>
              </tr>
            );
          })}
        </DataTable>
      </Card>
    </div>
  );
}
