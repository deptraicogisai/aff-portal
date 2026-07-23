import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { buildTrackingLink } from "@/lib/tracking";
import { Card, CardHeader } from "@/components/ui/card";
import { DataTable, Td } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { CopyLinkButton } from "@/components/copy-link-button";

export default async function AffiliateLinksPage() {
  const session = await getSession();
  if (!session?.affiliateId) redirect("/login");

  const settings = await prisma.networkSetting.findUnique({
    where: { id: "default" },
  });
  const base =
    process.env.TRACKING_BASE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    `http://${settings?.trackingDomain || "localhost:3000"}`;

  const offers = await prisma.offer.findMany({
    where: {
      status: "ACTIVE",
      OR: [
        { isPublic: true, requireApproval: false },
        {
          affiliateAccess: {
            some: {
              affiliateId: session.affiliateId,
              status: "APPROVED",
            },
          },
        },
      ],
    },
    include: {
      affiliateAccess: {
        where: { affiliateId: session.affiliateId },
      },
    },
  });

  const runnable = offers.filter((o) => {
    const access = o.affiliateAccess[0];
    if (access?.status === "BLOCKED") return false;
    if (o.requireApproval || !o.isPublic) return access?.status === "APPROVED";
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Tracking links
        </h2>
        <p className="text-sm text-muted">
          Copy links for offers you are approved to run. Append &sub1=… for sub-IDs.
        </p>
      </div>

      <Card>
        <CardHeader title="Your links" />
        <DataTable
          columns={["Offer", "Type", "Tracking URL", "Copy"]}
          empty={runnable.length === 0}
        >
          {runnable.map((o) => {
            const link = buildTrackingLink(base, o.id, session.affiliateId!);
            return (
              <tr key={o.id} className="hover:bg-muted-bg/40">
                <Td className="font-medium">{o.name}</Td>
                <Td>
                  <Badge>{o.payoutType}</Badge>
                </Td>
                <Td>
                  <code className="block max-w-md truncate font-mono text-xs text-muted">
                    {link}
                  </code>
                </Td>
                <Td>
                  <CopyLinkButton value={link} />
                </Td>
              </tr>
            );
          })}
        </DataTable>
      </Card>
    </div>
  );
}
