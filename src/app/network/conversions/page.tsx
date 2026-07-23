import { prisma } from "@/lib/db";
import { updateConversionStatus } from "@/lib/actions";
import { Card, CardHeader } from "@/components/ui/card";
import { DataTable, Td } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatMoney } from "@/lib/utils";

export default async function ConversionsPage() {
  const conversions = await prisma.conversion.findMany({
    take: 100,
    orderBy: { createdAt: "desc" },
    include: { offer: true, affiliate: true, click: true },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Conversions
        </h2>
        <p className="text-sm text-muted">
          Review, approve, or reject tracked events
        </p>
      </div>

      <Card>
        <CardHeader title="Recent conversions" description="Latest 100 events" />
        <DataTable
          columns={[
            "Event ID",
            "Offer",
            "Affiliate",
            "Txn",
            "Payout",
            "Revenue",
            "Status",
            "Time",
            "Actions",
          ]}
          empty={conversions.length === 0}
        >
          {conversions.map((c) => (
            <tr key={c.id} className="hover:bg-muted-bg/40">
              <Td className="font-mono text-xs">{c.eventId.slice(0, 14)}…</Td>
              <Td>{c.offer.name}</Td>
              <Td>{c.affiliate.name}</Td>
              <Td className="font-mono text-xs text-muted">
                {c.click?.transactionId?.slice(0, 12) || "—"}
              </Td>
              <Td>{formatMoney(c.payout)}</Td>
              <Td>{formatMoney(c.revenue)}</Td>
              <Td>
                <Badge status={c.status}>{c.status}</Badge>
              </Td>
              <Td className="text-muted whitespace-nowrap">{formatDate(c.createdAt)}</Td>
              <Td>
                <div className="flex gap-1">
                  {c.status !== "APPROVED" ? (
                    <form
                      action={async () => {
                        "use server";
                        await updateConversionStatus(c.id, "APPROVED");
                      }}
                    >
                      <Button size="sm" variant="outline" type="submit">
                        Approve
                      </Button>
                    </form>
                  ) : null}
                  {c.status !== "REJECTED" ? (
                    <form
                      action={async () => {
                        "use server";
                        await updateConversionStatus(c.id, "REJECTED");
                      }}
                    >
                      <Button size="sm" variant="ghost" type="submit">
                        Reject
                      </Button>
                    </form>
                  ) : null}
                </div>
              </Td>
            </tr>
          ))}
        </DataTable>
      </Card>
    </div>
  );
}
