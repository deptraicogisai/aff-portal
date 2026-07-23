import { redirect } from "next/navigation";
import { getSession, portalHome } from "@/lib/auth";
import Link from "next/link";

export default async function HomePage() {
  const session = await getSession();
  if (session) redirect(portalHome(session.role));

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#07111f] text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 20% -10%, #0f766e55, transparent), radial-gradient(ellipse 60% 40% at 90% 10%, #0369a144, transparent), linear-gradient(180deg, #07111f 0%, #0b1a2e 100%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="font-display text-xl font-semibold tracking-tight">
          AffNetwork
        </div>
        <Link
          href="/login"
          className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-500"
        >
          Sign in
        </Link>
      </header>

      <main className="relative z-10 mx-auto flex max-w-6xl flex-col px-6 pb-24 pt-16 md:pt-24">
        <p className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-teal-300/90">
          Affiliate tracking platform
        </p>
        <h1 className="max-w-3xl font-display text-4xl font-semibold leading-tight tracking-tight md:text-6xl">
          AffNetwork
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 md:text-lg">
          Run your affiliate network with offer management, S2S tracking,
          conversion control, and reporting — built for network operators,
          publishers, and advertisers.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/login"
            className="rounded-lg bg-teal-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
          >
            Open dashboard
          </Link>
          <a
            href="#demo"
            className="rounded-lg border border-white/15 bg-white/5 px-5 py-3 text-sm font-medium text-white transition hover:bg-white/10"
          >
            Demo accounts
          </a>
        </div>

        <section
          id="demo"
          className="mt-20 grid gap-4 md:grid-cols-3"
        >
          {[
            {
              role: "Network Admin",
              email: "admin@affnetwork.local",
              desc: "Full control — offers, affiliates, conversions, reports",
            },
            {
              role: "Affiliate",
              email: "aff@traffic.test",
              desc: "Browse offers, generate links, view payouts",
            },
            {
              role: "Advertiser",
              email: "adv@acme.test",
              desc: "Monitor campaign cost and conversion performance",
            },
          ].map((item) => (
            <div
              key={item.role}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur"
            >
              <div className="text-sm font-semibold text-teal-300">{item.role}</div>
              <div className="mt-2 font-mono text-xs text-slate-200">{item.email}</div>
              <p className="mt-2 text-sm text-slate-400">{item.desc}</p>
              <p className="mt-3 text-xs text-slate-500">Password: password123</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
