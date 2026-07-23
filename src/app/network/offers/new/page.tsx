import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { createOffer } from "@/lib/actions";
import { Card, CardHeader } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export default async function NewOfferPage() {
  const advertisers = await prisma.advertiser.findMany({
    where: { status: "ACTIVE" },
    orderBy: { name: "asc" },
  });

  async function action(formData: FormData) {
    "use server";
    await createOffer(formData);
    redirect("/network/offers");
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/network/offers" className="text-sm text-muted hover:text-primary">
          ← Offers
        </Link>
        <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">
          Create offer
        </h2>
      </div>

      <Card>
        <CardHeader
          title="Offer details"
          description="Macros supported in URL: {transaction_id}, {affiliate_id}, {offer_id}, {sub1}…"
        />
        <form action={action} className="grid gap-4 p-5 sm:grid-cols-2">
          <Field label="Offer name" className="sm:col-span-2">
            <Input name="name" required placeholder="Finance Lead Gen - US" />
          </Field>
          <Field label="Advertiser" className="sm:col-span-2">
            <Select name="advertiserId" required defaultValue="">
              <option value="" disabled>
                Select advertiser
              </option>
              {advertisers.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Description" className="sm:col-span-2">
            <Textarea name="description" placeholder="Offer description…" />
          </Field>
          <Field label="Offer URL" className="sm:col-span-2">
            <Input
              name="offerUrl"
              required
              placeholder="https://example.com/land?clickid={transaction_id}"
            />
          </Field>
          <Field label="Preview URL" className="sm:col-span-2">
            <Input name="previewUrl" placeholder="https://example.com/land" />
          </Field>
          <Field label="Payout type">
            <Select name="payoutType" defaultValue="CPA">
              <option value="CPA">CPA</option>
              <option value="CPC">CPC</option>
              <option value="CPI">CPI</option>
              <option value="CPS">CPS (%)</option>
              <option value="CPL">CPL</option>
            </Select>
          </Field>
          <Field label="Status">
            <Select name="status" defaultValue="ACTIVE">
              <option value="ACTIVE">Active</option>
              <option value="PAUSED">Paused</option>
              <option value="PENDING">Pending</option>
            </Select>
          </Field>
          <Field label="Default payout">
            <Input name="defaultPayout" type="number" step="0.01" defaultValue="0" />
          </Field>
          <Field label="Default revenue">
            <Input name="defaultRevenue" type="number" step="0.01" defaultValue="0" />
          </Field>
          <Field label="Countries (comma ISO)">
            <Input name="countries" placeholder="US,CA,GB" />
          </Field>
          <Field label="Conversion cap">
            <Input name="conversionCap" type="number" placeholder="Optional" />
          </Field>
          <Field label="Daily conversion cap">
            <Input name="dailyConversionCap" type="number" placeholder="Optional" />
          </Field>
          <div className="flex items-center gap-6 sm:col-span-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="requireApproval" className="rounded" />
              Require affiliate approval
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="isPublic" defaultChecked className="rounded" />
              Public offer
            </label>
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Link href="/network/offers">
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </Link>
            <Button type="submit">Create offer</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
