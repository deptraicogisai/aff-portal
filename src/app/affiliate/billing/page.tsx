import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Card, CardHeader, StatCard } from "@/components/ui/card";
import { formatMoney } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export default async function AffiliateBillingPage() {
  const session = await getSession();
  if (!session?.affiliateId) redirect("/login");

  const affiliate = await prisma.affiliate.findUnique({
    where: { id: session.affiliateId },
  });

  const earnings = await prisma.conversion.aggregate({
    where: { affiliateId: session.affiliateId, status: "APPROVED" },
    _sum: { payout: true },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Billing
        </h2>
        <p className="text-sm text-muted">Earnings and payment method</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          label="Approved earnings"
          value={formatMoney(earnings._sum.payout ?? 0)}
          tone="success"
        />
        <StatCard
          label="Account status"
          value={affiliate?.status || "—"}
          hint={`Tier: ${affiliate?.tier || "default"}`}
        />
      </div>

      <Card>
        <CardHeader title="Payment method" />
        <div className="space-y-3 p-5 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted">Method</span>
            <Badge>{affiliate?.paymentMethod || "Not set"}</Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted">Details</span>
            <span>{affiliate?.paymentDetails || "—"}</span>
          </div>
          <p className="pt-2 text-xs text-muted">
            Invoice generation and payout scheduling will be available in a later
            release. Contact your network manager to update payment details.
          </p>
        </div>
      </Card>
    </div>
  );
}
