import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Card, CardHeader, StatCard } from "@/components/ui/card";
import { DataTable, Td } from "@/components/ui/data-table";
import { formatMoney, formatNumber } from "@/lib/utils";

export default async function AdvertiserReportsPage() {
  const session = await getSession();
  if (!session?.advertiserId) redirect("/login");

  const offers = await prisma.offer.findMany({
    where: { advertiserId: session.advertiserId },
    include: {
      _count: { select: { clicks: true, conversions: true } },
      conversions: {
        where: { status: "APPROVED" },
        select: { revenue: true },
      },
    },
  });

  const rows = offers.map((o) => ({
    ...o,
    cost: o.conversions.reduce((s, c) => s + c.revenue, 0),
  }));

  const totals = rows.reduce(
    (a, r) => {
      a.clicks += r._count.clicks;
      a.conversions += r._count.conversions;
      a.cost += r.cost;
      return a;
    },
    { clicks: 0, conversions: 0, cost: 0 }
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Reports
        </h2>
        <p className="text-sm text-muted">Cost and conversion performance</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Clicks" value={formatNumber(totals.clicks)} tone="accent" />
        <StatCard
          label="Conversions"
          value={formatNumber(totals.conversions)}
          tone="success"
        />
        <StatCard label="Total cost" value={formatMoney(totals.cost)} />
      </div>

      <Card>
        <CardHeader title="By offer" />
        <DataTable
          columns={["Offer", "Clicks", "Conv.", "CR", "Cost"]}
          empty={rows.length === 0}
        >
          {rows.map((r) => (
            <tr key={r.id} className="hover:bg-muted-bg/40">
              <Td className="font-medium">{r.name}</Td>
              <Td>{formatNumber(r._count.clicks)}</Td>
              <Td>{formatNumber(r._count.conversions)}</Td>
              <Td>
                {r._count.clicks > 0
                  ? ((r._count.conversions / r._count.clicks) * 100).toFixed(2)
                  : "0.00"}
                %
              </Td>
              <Td>{formatMoney(r.cost)}</Td>
            </tr>
          ))}
        </DataTable>
      </Card>
    </div>
  );
}
