import { prisma } from "@/lib/db";
import { updateNetworkSettings } from "@/lib/actions";
import { Card, CardHeader } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default async function SettingsPage() {
  const settings = await prisma.networkSetting.findUnique({
    where: { id: "default" },
  });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Settings
        </h2>
        <p className="text-sm text-muted">Network brand and tracking configuration</p>
      </div>

      <Card>
        <CardHeader title="Brand & tracking" />
        <form action={updateNetworkSettings} className="space-y-4 p-5">
          <Field label="Network name">
            <Input
              name="networkName"
              defaultValue={settings?.networkName || "AffNetwork"}
              required
            />
          </Field>
          <Field label="Brand email">
            <Input
              name="brandEmail"
              type="email"
              defaultValue={settings?.brandEmail || ""}
            />
          </Field>
          <Field label="Tracking domain">
            <Input
              name="trackingDomain"
              defaultValue={settings?.trackingDomain || "localhost:3000"}
            />
          </Field>
          <Button type="submit">Save settings</Button>
        </form>
      </Card>

      <Card>
        <CardHeader title="Tracking endpoints" description="HasOffers-style public URLs" />
        <div className="space-y-3 p-5 font-mono text-xs">
          <div className="rounded-lg bg-muted-bg p-3">
            GET /click?offer_id=…&affiliate_id=…&sub1=…
          </div>
          <div className="rounded-lg bg-muted-bg p-3">
            GET /postback?transaction_id=…&amount=…
          </div>
        </div>
      </Card>
    </div>
  );
}
