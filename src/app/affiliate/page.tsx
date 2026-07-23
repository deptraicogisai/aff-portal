import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getDashboardStats } from "@/lib/tracking";
import { prisma } from "@/lib/db";
import { StatCard, Card, CardHeader } from "@/components/ui/card";
import { DataTable, Td } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatMoney, formatNumber } from "@/lib/utils";

export default async function AffiliateDashboard() {
  const session = await getSession();
  if (!session?.affiliateId) redirect("/login");

  const stats = await getDashboardStats({ affiliateId: session.affiliateId });
  const recent = await prisma.conversion.findMany({
    where: { affiliateId: session.affiliateId },
    take: 8,
    orderBy: { createdAt: "desc" },
    include: { offer: true },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Dashboard
        </h2>
        <p className="text-sm text-muted">Your publisher performance</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Clicks" value={formatNumber(stats.clicks)} tone="accent" />
        <StatCard
          label="Conversions"
          value={formatNumber(stats.conversions)}
          hint={`${stats.cr.toFixed(2)}% CR`}
          tone="success"
        />
        <StatCard label="Earnings" value={formatMoney(stats.payout)} />
        <StatCard
          label="Approved offers"
          value={formatNumber(stats.offerCount)}
          tone="warning"
        />
      </div>

      <Card>
        <CardHeader title="Recent conversions" />
        <DataTable
          columns={["Offer", "Payout", "Status", "Time"]}
          empty={recent.length === 0}
        >
          {recent.map((c) => (
            <tr key={c.id} className="hover:bg-muted-bg/40">
              <Td>{c.offer.name}</Td>
              <Td>{formatMoney(c.payout)}</Td>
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
