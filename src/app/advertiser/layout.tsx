import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { fullName } from "@/lib/utils";
import { AppShell, advertiserNav } from "@/components/app-shell";

export default async function AdvertiserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "ADVERTISER") redirect("/login");

  return (
    <AppShell
      title="Advertiser"
      subtitle="Advertiser portal"
      userName={fullName(session.firstName, session.lastName)}
      nav={advertiserNav}
    >
      {children}
    </AppShell>
  );
}
