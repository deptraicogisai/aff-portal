import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getDashboardStats } from "@/lib/tracking";
import { prisma } from "@/lib/db";
import { StatCard, Card, CardHeader } from "@/components/ui/card";
import { DataTable, Td } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatMoney, formatNumber } from "@/lib/utils";

export default async function AdvertiserDashboard() {
  const session = await getSession();
  if (!session?.advertiserId) redirect("/login");

  const stats = await getDashboardStats({ advertiserId: session.advertiserId });
  const recent = await prisma.conversion.findMany({
    where: { offer: { advertiserId: session.advertiserId } },
    take: 8,
    orderBy: { createdAt: "desc" },
    include: { offer: true, affiliate: true },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Dashboard
        </h2>
        <p className="text-sm text-muted">Campaign cost and performance</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Clicks" value={formatNumber(stats.clicks)} tone="accent" />
        <StatCard
          label="Conversions"
          value={formatNumber(stats.conversions)}
          tone="success"
        />
        <StatCard
          label="Cost (revenue)"
          value={formatMoney(stats.revenue)}
          hint="Amount billed by the network"
        />
        <StatCard
          label="Active offers"
          value={formatNumber(stats.offerCount)}
          tone="warning"
        />
      </div>

      <Card>
        <CardHeader title="Recent conversions" />
        <DataTable
          columns={["Offer", "Affiliate", "Cost", "Status", "Time"]}
          empty={recent.length === 0}
        >
          {recent.map((c) => (
            <tr key={c.id} className="hover:bg-muted-bg/40">
              <Td>{c.offer.name}</Td>
              <Td>{c.affiliate.name}</Td>
              <Td>{formatMoney(c.revenue)}</Td>
              <Td>
                <Badge status={c.status}>{c.status}</Badge>
              </Td>
              <Td className="text-muted">{formatDate(c.createdAt)}</Td>
            </tr>
          ))}
        </DataTable>
      </Card>
    </div>
  );
}
