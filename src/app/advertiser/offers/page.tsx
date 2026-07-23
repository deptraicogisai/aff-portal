import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Card, CardHeader } from "@/components/ui/card";
import { DataTable, Td } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { formatMoney } from "@/lib/utils";

export default async function AdvertiserOffersPage() {
  const session = await getSession();
  if (!session?.advertiserId) redirect("/login");

  const offers = await prisma.offer.findMany({
    where: { advertiserId: session.advertiserId },
    include: {
      _count: { select: { clicks: true, conversions: true } },
    },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Your offers
        </h2>
        <p className="text-sm text-muted">Campaigns running on this network</p>
      </div>

      <Card>
        <CardHeader title="Offers" />
        <DataTable
          columns={["Name", "Type", "Revenue", "Traffic", "Status"]}
          empty={offers.length === 0}
        >
          {offers.map((o) => (
            <tr key={o.id} className="hover:bg-muted-bg/40">
              <Td className="font-medium">{o.name}</Td>
              <Td>
                <Badge>{o.payoutType}</Badge>
              </Td>
              <Td>
                {o.payoutType === "CPS"
                  ? `${o.defaultRevenue}%`
                  : formatMoney(o.defaultRevenue)}
              </Td>
              <Td className="text-muted">
                {o._count.clicks} clicks · {o._count.conversions} conv.
              </Td>
              <Td>
                <Badge status={o.status}>{o.status}</Badge>
              </Td>
            </tr>
          ))}
        </DataTable>
      </Card>
    </div>
  );
}
