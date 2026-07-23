import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { fullName } from "@/lib/utils";
import { AppShell, networkNav } from "@/components/app-shell";

export default async function NetworkLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "NETWORK") redirect("/login");

  return (
    <AppShell
      title="Network"
      subtitle="Network operations"
      userName={fullName(session.firstName, session.lastName)}
      nav={networkNav}
    >
      {children}
    </AppShell>
  );
}
