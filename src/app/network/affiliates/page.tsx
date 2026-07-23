import { prisma } from "@/lib/db";
import { createAffiliate } from "@/lib/actions";
import { Card, CardHeader } from "@/components/ui/card";
import { DataTable, Td } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { formatDate } from "@/lib/utils";

export default async function AffiliatesPage() {
  const affiliates = await prisma.affiliate.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { clicks: true, conversions: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Affiliates
        </h2>
        <p className="text-sm text-muted">Manage publishers on your network</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="All affiliates" description={`${affiliates.length} total`} />
          <DataTable
            columns={["Name", "Tier", "Traffic", "Status", "Joined"]}
            empty={affiliates.length === 0}
          >
            {affiliates.map((a) => (
              <tr key={a.id} className="hover:bg-muted-bg/40">
                <Td>
                  <div className="font-medium">{a.name}</div>
                  <div className="text-xs text-muted">{a.email}</div>
                </Td>
                <Td className="capitalize">{a.tier}</Td>
                <Td className="text-muted">
                  {a._count.clicks} clicks · {a._count.conversions} conv.
                </Td>
                <Td>
                  <Badge status={a.status}>{a.status}</Badge>
                </Td>
                <Td className="text-muted">{formatDate(a.createdAt)}</Td>
              </tr>
            ))}
          </DataTable>
        </Card>

        <Card>
          <CardHeader title="Add affiliate" />
          <form action={createAffiliate} className="space-y-3 p-5">
            <Field label="Name">
              <Input name="name" required />
            </Field>
            <Field label="Email">
              <Input name="email" type="email" required />
            </Field>
            <Field label="Company">
              <Input name="company" />
            </Field>
            <Field label="Tier">
              <Select name="tier" defaultValue="default">
                <option value="default">Default</option>
                <option value="silver">Silver</option>
                <option value="gold">Gold</option>
              </Select>
            </Field>
            <Button type="submit" className="w-full">
              Create affiliate
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
