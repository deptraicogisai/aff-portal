import { prisma } from "@/lib/db";
import { Card, CardHeader, StatCard } from "@/components/ui/card";
import { DataTable, Td } from "@/components/ui/data-table";
import { formatMoney, formatNumber } from "@/lib/utils";

export default async function ReportsPage() {
  const offers = await prisma.offer.findMany({
    include: {
      advertiser: true,
      _count: { select: { clicks: true, conversions: true } },
      conversions: {
        where: { status: "APPROVED" },
        select: { payout: true, revenue: true },
      },
    },
    orderBy: { name: "asc" },
  });

  const affiliates = await prisma.affiliate.findMany({
    include: {
      _count: { select: { clicks: true, conversions: true } },
      conversions: {
        where: { status: "APPROVED" },
        select: { payout: true, revenue: true },
      },
    },
    orderBy: { name: "asc" },
  });

  const totals = offers.reduce(
    (acc, o) => {
      acc.clicks += o._count.clicks;
      acc.conversions += o._count.conversions;
      acc.revenue += o.conversions.reduce((s, c) => s + c.revenue, 0);
      acc.payout += o.conversions.reduce((s, c) => s + c.payout, 0);
      return acc;
    },
    { clicks: 0, conversions: 0, revenue: 0, payout: 0 }
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Reports
        </h2>
        <p className="text-sm text-muted">Performance by offer and affiliate</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Clicks" value={formatNumber(totals.clicks)} tone="accent" />
        <StatCard
          label="Conversions"
          value={formatNumber(totals.conversions)}
          tone="success"
        />
        <StatCard label="Revenue" value={formatMoney(totals.revenue)} />
        <StatCard
          label="Profit"
          value={formatMoney(totals.revenue - totals.payout)}
          tone="warning"
        />
      </div>

      <Card>
        <CardHeader title="By offer" />
        <DataTable
          columns={["Offer", "Advertiser", "Clicks", "Conv.", "CR", "Payout", "Revenue", "Profit"]}
          empty={offers.length === 0}
        >
          {offers.map((o) => {
            const payout = o.conversions.reduce((s, c) => s + c.payout, 0);
            const revenue = o.conversions.reduce((s, c) => s + c.revenue, 0);
            const cr =
              o._count.clicks > 0
                ? (o._count.conversions / o._count.clicks) * 100
                : 0;
            return (
              <tr key={o.id} className="hover:bg-muted-bg/40">
                <Td className="font-medium">{o.name}</Td>
                <Td>{o.advertiser.name}</Td>
                <Td>{formatNumber(o._count.clicks)}</Td>
                <Td>{formatNumber(o._count.conversions)}</Td>
                <Td>{cr.toFixed(2)}%</Td>
                <Td>{formatMoney(payout)}</Td>
                <Td>{formatMoney(revenue)}</Td>
                <Td className="font-medium">{formatMoney(revenue - payout)}</Td>
              </tr>
            );
          })}
        </DataTable>
      </Card>

      <Card>
        <CardHeader title="By affiliate" />
        <DataTable
          columns={["Affiliate", "Clicks", "Conv.", "CR", "Payout", "Revenue"]}
          empty={affiliates.length === 0}
        >
          {affiliates.map((a) => {
            const payout = a.conversions.reduce((s, c) => s + c.payout, 0);
            const revenue = a.conversions.reduce((s, c) => s + c.revenue, 0);
            const cr =
              a._count.clicks > 0
                ? (a._count.conversions / a._count.clicks) * 100
                : 0;
            return (
              <tr key={a.id} className="hover:bg-muted-bg/40">
                <Td className="font-medium">{a.name}</Td>
                <Td>{formatNumber(a._count.clicks)}</Td>
                <Td>{formatNumber(a._count.conversions)}</Td>
                <Td>{cr.toFixed(2)}%</Td>
                <Td>{formatMoney(payout)}</Td>
                <Td>{formatMoney(revenue)}</Td>
              </tr>
            );
          })}
        </DataTable>
      </Card>
    </div>
  );
}
