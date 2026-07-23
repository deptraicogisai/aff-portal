import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { applyToOffer } from "@/lib/actions";
import { Card, CardHeader } from "@/components/ui/card";
import { DataTable, Td } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/utils";
import Link from "next/link";

export default async function AffiliateOffersPage() {
  const session = await getSession();
  if (!session?.affiliateId) redirect("/login");

  const offers = await prisma.offer.findMany({
    where: {
      OR: [
        { status: "ACTIVE", isPublic: true },
        {
          status: "ACTIVE",
          affiliateAccess: {
            some: {
              affiliateId: session.affiliateId,
              status: { in: ["APPROVED", "PENDING"] },
            },
          },
        },
      ],
    },
    include: {
      advertiser: true,
      affiliateAccess: {
        where: { affiliateId: session.affiliateId },
      },
    },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Offer marketplace
        </h2>
        <p className="text-sm text-muted">Browse and apply to available offers</p>
      </div>

      <Card>
        <CardHeader title="Available offers" />
        <DataTable
          columns={["Offer", "Type", "Payout", "Geo", "Access", "Action"]}
          empty={offers.length === 0}
        >
          {offers.map((o) => {
            const access = o.affiliateAccess[0];
            const approved =
              access?.status === "APPROVED" ||
              (!o.requireApproval && o.isPublic && access?.status !== "BLOCKED");
            const payout =
              access?.customPayout ?? o.defaultPayout;

            return (
              <tr key={o.id} className="hover:bg-muted-bg/40">
                <Td>
                  <div className="font-medium">{o.name}</div>
                  <div className="text-xs text-muted">{o.advertiser.name}</div>
                </Td>
                <Td>
                  <Badge>{o.payoutType}</Badge>
                </Td>
                <Td>
                  {o.payoutType === "CPS"
                    ? `${payout}%`
                    : formatMoney(payout)}
                </Td>
                <Td>{o.countries || "All"}</Td>
                <Td>
                  {access ? (
                    <Badge status={access.status}>{access.status}</Badge>
                  ) : o.requireApproval ? (
                    <Badge status="PENDING">NEED APPLY</Badge>
                  ) : (
                    <Badge status="APPROVED">OPEN</Badge>
                  )}
                </Td>
                <Td>
                  {approved ? (
                    <Link href="/affiliate/links">
                      <Button size="sm" variant="outline">
                        Get link
                      </Button>
                    </Link>
                  ) : access?.status === "PENDING" ? (
                    <span className="text-xs text-muted">Pending…</span>
                  ) : (
                    <form
                      action={async () => {
                        "use server";
                        await applyToOffer(o.id);
                      }}
                    >
                      <Button size="sm" type="submit">
                        Apply
                      </Button>
                    </form>
                  )}
                </Td>
              </tr>
            );
          })}
        </DataTable>
      </Card>
    </div>
  );
}
