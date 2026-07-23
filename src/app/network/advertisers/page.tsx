import { prisma } from "@/lib/db";
import { createAdvertiser } from "@/lib/actions";
import { Card, CardHeader } from "@/components/ui/card";
import { DataTable, Td } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/lib/utils";

export default async function AdvertisersPage() {
  const advertisers = await prisma.advertiser.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { offers: true } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Advertisers
        </h2>
        <p className="text-sm text-muted">Manage offer owners on your network</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="All advertisers" description={`${advertisers.length} total`} />
          <DataTable
            columns={["Name", "Offers", "Status", "Created"]}
            empty={advertisers.length === 0}
          >
            {advertisers.map((a) => (
              <tr key={a.id} className="hover:bg-muted-bg/40">
                <Td>
                  <div className="font-medium">{a.name}</div>
                  <div className="text-xs text-muted">{a.email}</div>
                </Td>
                <Td>{a._count.offers}</Td>
                <Td>
                  <Badge status={a.status}>{a.status}</Badge>
                </Td>
                <Td className="text-muted">{formatDate(a.createdAt)}</Td>
              </tr>
            ))}
          </DataTable>
        </Card>

        <Card>
          <CardHeader title="Add advertiser" />
          <form action={createAdvertiser} className="space-y-3 p-5">
            <Field label="Name">
              <Input name="name" required />
            </Field>
            <Field label="Email">
              <Input name="email" type="email" required />
            </Field>
            <Field label="Company">
              <Input name="company" />
            </Field>
            <Button type="submit" className="w-full">
              Create advertiser
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
