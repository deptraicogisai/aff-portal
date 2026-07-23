import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { fullName } from "@/lib/utils";
import { AppShell, affiliateNav } from "@/components/app-shell";

export default async function AffiliateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "AFFILIATE") redirect("/login");

  return (
    <AppShell
      title="Affiliate"
      subtitle="Publisher portal"
      userName={fullName(session.firstName, session.lastName)}
      nav={affiliateNav}
    >
      {children}
    </AppShell>
  );
}
