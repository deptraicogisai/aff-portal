"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button } from "@/components/ui/button";

function TestLandContent() {
  const params = useSearchParams();
  const clickid = params.get("clickid") || params.get("transaction_id") || "";
  const aff = params.get("aff") || params.get("affiliate_id") || "";
  const offer = params.get("offer") || params.get("offer_id") || "";
  const sub = params.get("sub") || params.get("sub1") || "";
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  async function firePostback() {
    if (!clickid) {
      setResult("Missing clickid / transaction_id");
      return;
    }
    setLoading(true);
    setResult("");
    try {
      const url = `/postback?transaction_id=${encodeURIComponent(clickid)}&amount=99`;
      const res = await fetch(url);
      const data = await res.json();
      setResult(JSON.stringify(data, null, 2));
    } catch (e) {
      setResult(String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <p className="text-xs font-medium uppercase tracking-wider text-teal-700">
        Local test landing
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">
        Offer landing page
      </h1>
      <p className="mt-2 text-sm text-muted">
        You were redirected here after a tracking click. Use the button below to
        simulate an advertiser S2S postback.
      </p>

      <dl className="mt-8 space-y-3 rounded-xl border border-card-border bg-card p-5 text-sm">
        <div>
          <dt className="text-xs text-muted">clickid / transaction_id</dt>
          <dd className="mt-1 break-all font-mono text-xs">
            {clickid || "—"}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted">affiliate</dt>
          <dd className="mt-1 font-mono text-xs">{aff || "—"}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">offer</dt>
          <dd className="mt-1 font-mono text-xs">{offer || "—"}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">sub</dt>
          <dd className="mt-1 font-mono text-xs">{sub || "—"}</dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button onClick={firePostback} disabled={loading || !clickid}>
          {loading ? "Sending…" : "Simulate conversion postback"}
        </Button>
      </div>

      {result ? (
        <pre className="mt-4 overflow-x-auto rounded-lg bg-slate-900 p-4 font-mono text-xs text-emerald-300">
          {result}
        </pre>
      ) : null}
    </div>
  );
}

export default function TestLandPage() {
  return (
    <Suspense
      fallback={
        <div className="p-16 text-center text-sm text-muted">Loading…</div>
      }
    >
      <TestLandContent />
    </Suspense>
  );
}
