"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Megaphone,
  Users,
  Building2,
  MousePointerClick,
  BarChart3,
  Settings,
  LogOut,
  Link2,
  Wallet,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export const networkNav: NavItem[] = [
  { href: "/network", label: "Dashboard", icon: LayoutDashboard },
  { href: "/network/offers", label: "Offers", icon: Megaphone },
  { href: "/network/affiliates", label: "Affiliates", icon: Users },
  { href: "/network/advertisers", label: "Advertisers", icon: Building2 },
  { href: "/network/conversions", label: "Conversions", icon: MousePointerClick },
  { href: "/network/reports", label: "Reports", icon: BarChart3 },
  { href: "/network/settings", label: "Settings", icon: Settings },
];

export const affiliateNav: NavItem[] = [
  { href: "/affiliate", label: "Dashboard", icon: LayoutDashboard },
  { href: "/affiliate/offers", label: "Offers", icon: Megaphone },
  { href: "/affiliate/links", label: "Tracking Links", icon: Link2 },
  { href: "/affiliate/conversions", label: "Conversions", icon: MousePointerClick },
  { href: "/affiliate/reports", label: "Reports", icon: BarChart3 },
  { href: "/affiliate/billing", label: "Billing", icon: Wallet },
];

export const advertiserNav: NavItem[] = [
  { href: "/advertiser", label: "Dashboard", icon: LayoutDashboard },
  { href: "/advertiser/offers", label: "Offers", icon: Megaphone },
  { href: "/advertiser/reports", label: "Reports", icon: BarChart3 },
];

export function AppShell({
  title,
  subtitle,
  userName,
  nav,
  children,
}: {
  title: string;
  subtitle: string;
  userName: string;
  nav: NavItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col bg-sidebar text-sidebar-fg">
        <div className="border-b border-white/10 px-5 py-5">
          <div className="font-display text-lg font-semibold tracking-tight text-white">
            AffNetwork
          </div>
          <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {nav.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== nav[0].href && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition",
                  active
                    ? "bg-sidebar-active text-white"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4 shrink-0 opacity-80" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 p-4">
          <div className="mb-3 truncate text-sm text-slate-300">{userName}</div>
          <form action="/api/auth/logout" method="post">
            <button
              type="submit"
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-card-border bg-card/90 px-6 py-3 backdrop-blur">
          <div className="text-sm text-muted">
            <span className="font-medium text-foreground">{title}</span>
            <span className="mx-2 text-card-border">/</span>
            portal
          </div>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
