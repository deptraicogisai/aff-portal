import Link from "next/link";
import { prisma } from "@/lib/db";
import { Card, CardHeader } from "@/components/ui/card";
import { DataTable, Td } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/utils";
import { updateOfferStatus } from "@/lib/actions";

export default async function OffersPage() {
  const offers = await prisma.offer.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      advertiser: true,
      _count: { select: { clicks: true, conversions: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight">
            Offers
          </h2>
          <p className="text-sm text-muted">
            Create and manage campaigns for your network
          </p>
        </div>
        <Link href="/network/offers/new">
          <Button>Create offer</Button>
        </Link>
      </div>

      <Card>
        <CardHeader title="All offers" description={`${offers.length} total`} />
        <DataTable
          columns={[
            "Name",
            "Advertiser",
            "Type",
            "Payout / Revenue",
            "Traffic",
            "Status",
            "Actions",
          ]}
          empty={offers.length === 0}
        >
          {offers.map((o) => (
            <tr key={o.id} className="hover:bg-muted-bg/40">
              <Td>
                <Link
                  href={`/network/offers/${o.id}`}
                  className="font-medium text-foreground hover:text-primary"
                >
                  {o.name}
                </Link>
                <div className="mt-0.5 font-mono text-[11px] text-muted">
                  {o.id.slice(0, 10)}…
                </div>
              </Td>
              <Td>{o.advertiser.name}</Td>
              <Td>
                <Badge>{o.payoutType}</Badge>
              </Td>
              <Td>
                {o.payoutType === "CPS"
                  ? `${o.defaultPayout}% / ${o.defaultRevenue}%`
                  : `${formatMoney(o.defaultPayout)} / ${formatMoney(o.defaultRevenue)}`}
              </Td>
              <Td className="text-muted">
                {o._count.clicks} clicks · {o._count.conversions} conv.
              </Td>
              <Td>
                <Badge status={o.status}>{o.status}</Badge>
              </Td>
              <Td>
                <div className="flex gap-2">
                  {o.status !== "ACTIVE" ? (
                    <form
                      action={async () => {
                        "use server";
                        await updateOfferStatus(o.id, "ACTIVE");
                      }}
                    >
                      <Button type="submit" size="sm" variant="outline">
                        Activate
                      </Button>
                    </form>
                  ) : (
                    <form
                      action={async () => {
                        "use server";
                        await updateOfferStatus(o.id, "PAUSED");
                      }}
                    >
                      <Button type="submit" size="sm" variant="ghost">
                        Pause
                      </Button>
                    </form>
                  )}
                </div>
              </Td>
            </tr>
          ))}
        </DataTable>
      </Card>
    </div>
  );
}
