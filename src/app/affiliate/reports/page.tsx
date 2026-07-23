import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Card, CardHeader, StatCard } from "@/components/ui/card";
import { DataTable, Td } from "@/components/ui/data-table";
import { formatMoney, formatNumber } from "@/lib/utils";

export default async function AffiliateReportsPage() {
  const session = await getSession();
  if (!session?.affiliateId) redirect("/login");

  const offers = await prisma.offer.findMany({
    where: {
      OR: [
        {
          affiliateAccess: {
            some: { affiliateId: session.affiliateId, status: "APPROVED" },
          },
        },
        { clicks: { some: { affiliateId: session.affiliateId } } },
      ],
    },
    include: {
      _count: {
        select: {
          clicks: true,
          conversions: true,
        },
      },
      clicks: {
        where: { affiliateId: session.affiliateId },
        select: { id: true },
      },
      conversions: {
        where: { affiliateId: session.affiliateId, status: "APPROVED" },
        select: { payout: true },
      },
    },
  });

  const rows = offers.map((o) => {
    const clicks = o.clicks.length;
    const payout = o.conversions.reduce((s, c) => s + c.payout, 0);
    const conversions = o.conversions.length;
    return { ...o, clicks, payout, conversions };
  });

  const totals = rows.reduce(
    (a, r) => {
      a.clicks += r.clicks;
      a.conversions += r.conversions;
      a.payout += r.payout;
      return a;
    },
    { clicks: 0, conversions: 0, payout: 0 }
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Reports
        </h2>
        <p className="text-sm text-muted">Performance by offer</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Clicks" value={formatNumber(totals.clicks)} tone="accent" />
        <StatCard
          label="Conversions"
          value={formatNumber(totals.conversions)}
          tone="success"
        />
        <StatCard label="Earnings" value={formatMoney(totals.payout)} />
      </div>

      <Card>
        <CardHeader title="By offer" />
        <DataTable
          columns={["Offer", "Clicks", "Conv.", "CR", "Earnings"]}
          empty={rows.length === 0}
        >
          {rows.map((r) => (
            <tr key={r.id} className="hover:bg-muted-bg/40">
              <Td className="font-medium">{r.name}</Td>
              <Td>{formatNumber(r.clicks)}</Td>
              <Td>{formatNumber(r.conversions)}</Td>
              <Td>
                {r.clicks > 0
                  ? ((r.conversions / r.clicks) * 100).toFixed(2)
                  : "0.00"}
                %
              </Td>
              <Td>{formatMoney(r.payout)}</Td>
            </tr>
          ))}
        </DataTable>
      </Card>
    </div>
  );
}
