import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Card, CardHeader } from "@/components/ui/card";
import { DataTable, Td } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatMoney } from "@/lib/utils";

export default async function AffiliateConversionsPage() {
  const session = await getSession();
  if (!session?.affiliateId) redirect("/login");

  const conversions = await prisma.conversion.findMany({
    where: { affiliateId: session.affiliateId },
    take: 100,
    orderBy: { createdAt: "desc" },
    include: { offer: true, click: true },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Conversions
        </h2>
        <p className="text-sm text-muted">Your tracked conversion events</p>
      </div>

      <Card>
        <CardHeader title="Recent conversions" />
        <DataTable
          columns={["Event", "Offer", "Txn", "Payout", "Status", "Time"]}
          empty={conversions.length === 0}
        >
          {conversions.map((c) => (
            <tr key={c.id} className="hover:bg-muted-bg/40">
              <Td className="font-mono text-xs">{c.eventId.slice(0, 12)}…</Td>
              <Td>{c.offer.name}</Td>
              <Td className="font-mono text-xs text-muted">
                {c.click?.transactionId?.slice(0, 12) || "—"}
              </Td>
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
