"use client";

import { Lock, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { PLANS, type PlanId } from "@/lib/plans";
import { grant } from "@/lib/unlock";

type PaystackTransaction = { reference: string };
type PaystackPopInstance = {
  newTransaction: (opts: {
    key: string;
    email: string;
    amount: number;
    currency?: string;
    metadata?: Record<string, unknown>;
    onSuccess: (t: PaystackTransaction) => void;
    onCancel?: () => void;
    onError?: (e: { message?: string }) => void;
  }) => void;
};
declare global {
  interface Window {
    PaystackPop?: new () => PaystackPopInstance;
  }
}

const PUBLIC_KEY = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY ?? "";
const DEV = process.env.NODE_ENV === "development";

function loadPaystack() {
  return new Promise<void>((resolve, reject) => {
    if (window.PaystackPop) return resolve();
    const s = document.createElement("script");
    s.src = "https://js.paystack.co/v2/inline.js";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Couldn't load Paystack. Check your internet connection."));
    document.head.appendChild(s);
  });
}

export function Paywall({ onUnlocked }: { onUnlocked: () => void }) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState<PlanId | null>(null);
  const [error, setError] = useState("");

  async function pay(plan: PlanId) {
    setError("");
    if (!PUBLIC_KEY) {
      if (DEV) {
        // Local testing without Paystack keys: unlock, and ask for a dev AI token.
        const t = await fetch("/api/dev-token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plan }),
        })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null);
        grant(plan, t?.token ?? null);
        onUnlocked();
        return;
      }
      setError("Payments are not set up yet. Please try again later.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Enter your email so Paystack can send your receipt.");
      return;
    }
    setBusy(plan);
    try {
      await loadPaystack();
      const Pop = window.PaystackPop;
      if (!Pop) throw new Error("Paystack is unavailable right now.");
      new Pop().newTransaction({
        key: PUBLIC_KEY,
        email,
        amount: PLANS[plan].amountKobo,
        currency: "NGN",
        metadata: { plan },
        onSuccess: async (t) => {
          try {
            const res = await fetch("/api/paystack/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ reference: t.reference }),
            });
            const data = (await res.json()) as { ok?: boolean; plan?: PlanId; token?: string | null; error?: string };
            if (!res.ok || !data.ok || !data.plan) throw new Error(data.error ?? "Payment could not be verified.");
            grant(data.plan, data.token);
            onUnlocked();
          } catch (e) {
            setError(
              `${e instanceof Error ? e.message : "Payment could not be verified."} Reference: ${t.reference}. Contact us with this reference if you were charged.`,
            );
          } finally {
            setBusy(null);
          }
        },
        onCancel: () => setBusy(null),
        onError: (e) => {
          setError(e.message ?? "Payment failed.");
          setBusy(null);
        },
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment failed.");
      setBusy(null);
    }
  }

  return (
    <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-5">
      <div className="mb-3 flex items-center gap-2 font-bold text-emerald-900">
        <Lock className="h-4 w-4" aria-hidden="true" /> Remove the watermark, download and unlock AI edits
      </div>
      {PUBLIC_KEY ? (
        <label className="mb-3 block text-xs font-semibold text-emerald-900">
          Email for your receipt
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1 w-full rounded-xl border border-emerald-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 focus:border-emerald-600 focus:outline-none"
          />
        </label>
      ) : null}
      <div className="grid gap-2 sm:grid-cols-2">
        {(Object.keys(PLANS) as PlanId[]).map((id) => {
          const p = PLANS[id];
          const featured = id === "daypass";
          return (
            <button
              key={id}
              type="button"
              disabled={busy !== null}
              onClick={() => pay(id)}
              className={`rounded-2xl px-4 py-3 text-left transition disabled:opacity-60 ${
                featured ? "bg-emerald-700 text-white hover:bg-emerald-800" : "border border-emerald-300 bg-white text-emerald-950 hover:bg-emerald-100"
              }`}
            >
              <div className="text-lg font-extrabold">₦{p.priceNaira}</div>
              <div className="text-sm font-semibold">{busy === id ? "Opening Paystack…" : p.label}</div>
              <div className={`mt-0.5 text-xs ${featured ? "text-emerald-100" : "text-emerald-800"}`}>{p.note}</div>
            </button>
          );
        })}
      </div>
      {!PUBLIC_KEY && DEV ? (
        <p className="mt-2 text-xs text-amber-800">Dev mode: no Paystack key set, so buttons unlock for testing.</p>
      ) : null}
      {error ? (
        <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      <p className="mt-3 flex items-center gap-1.5 text-xs text-emerald-900/80">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Secure payment by Paystack: card, bank transfer or USSD.
      </p>
    </div>
  );
}
