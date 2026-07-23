import { getDashboardStats } from "@/lib/tracking";
import { prisma } from "@/lib/db";
import { StatCard, Card, CardHeader } from "@/components/ui/card";
import { DataTable, Td } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatMoney, formatNumber } from "@/lib/utils";
import Link from "next/link";

export default async function NetworkDashboard() {
  const stats = await getDashboardStats();
  const recentConversions = await prisma.conversion.findMany({
    take: 8,
    orderBy: { createdAt: "desc" },
    include: {
      offer: true,
      affiliate: true,
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Dashboard
        </h2>
        <p className="text-sm text-muted">
          Network performance overview
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Clicks"
          value={formatNumber(stats.clicks)}
          hint={`${stats.cr.toFixed(2)}% CR`}
          tone="accent"
        />
        <StatCard
          label="Conversions"
          value={formatNumber(stats.conversions)}
          tone="success"
        />
        <StatCard
          label="Revenue"
          value={formatMoney(stats.revenue)}
          hint={`Payout ${formatMoney(stats.payout)}`}
        />
        <StatCard
          label="Profit"
          value={formatMoney(stats.profit)}
          hint={`${stats.offerCount} active offers · ${stats.affiliateCount} affiliates`}
          tone="warning"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Recent conversions"
            description="Latest tracked events across the network"
            action={
              <Link
                href="/network/conversions"
                className="text-sm font-medium text-primary hover:underline"
              >
                View all
              </Link>
            }
          />
          <DataTable
            columns={["Event", "Offer", "Affiliate", "Payout", "Revenue", "Status", "Time"]}
            empty={recentConversions.length === 0}
          >
            {recentConversions.map((c) => (
              <tr key={c.id} className="hover:bg-muted-bg/40">
                <Td className="font-mono text-xs">{c.eventId.slice(0, 12)}…</Td>
                <Td>{c.offer.name}</Td>
                <Td>{c.affiliate.name}</Td>
                <Td>{formatMoney(c.payout)}</Td>
                <Td>{formatMoney(c.revenue)}</Td>
                <Td>
                  <Badge status={c.status}>{c.status}</Badge>
                </Td>
                <Td className="text-muted">{formatDate(c.createdAt)}</Td>
              </tr>
            ))}
          </DataTable>
        </Card>

        <Card>
          <CardHeader title="Quick links" description="Common network actions" />
          <div className="space-y-2 p-5">
            {[
              { href: "/network/offers", label: "Manage offers" },
              { href: "/network/affiliates", label: "Approve affiliates" },
              { href: "/network/conversions", label: "Review conversions" },
              { href: "/network/reports", label: "Open reports" },
            ].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="block rounded-lg border border-card-border px-4 py-3 text-sm font-medium transition hover:border-primary/40 hover:bg-teal-50/50"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
