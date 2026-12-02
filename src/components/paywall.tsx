"use client";

import { LockSimple, ShieldCheck, SignIn } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { notifyAccessChanged, type Access } from "@/lib/access";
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

export function Paywall({ access, onUnlocked }: { access: Access; onUnlocked: () => void }) {
  const pathname = usePathname();
  const [busy, setBusy] = useState<PlanId | null>(null);
  const [error, setError] = useState("");

  async function pay(plan: PlanId) {
    setError("");
    if (access.mode === "local") {
      grant(plan); // local development without Supabase
      notifyAccessChanged();
      onUnlocked();
      return;
    }
    if (!PUBLIC_KEY || access.mode === "off") {
      setError("Payments are not set up yet. Please try again later.");
      return;
    }
    if (!access.email) {
      setError("Please sign in first.");
      return;
    }
    setBusy(plan);
    try {
      await loadPaystack();
      const Pop = window.PaystackPop;
      if (!Pop) throw new Error("Paystack is unavailable right now.");
      new Pop().newTransaction({
        key: PUBLIC_KEY,
        email: access.email,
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
            const data = (await res.json()) as { ok?: boolean; error?: string };
            if (!res.ok || !data.ok) throw new Error(data.error ?? "Payment could not be verified.");
            notifyAccessChanged();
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

  const needsSignIn = access.mode === "accounts" && !access.signedIn;

  return (
    <section aria-labelledby="paywall-title" className="rounded-lg border border-brand-200 bg-brand-50 p-5">
      <h3 id="paywall-title" className="mb-1 flex items-center gap-2 font-semibold text-brand-900">
        <LockSimple size={18} aria-hidden="true" /> Remove the watermark and download
      </h3>
      {needsSignIn ? (
        <>
          <p className="mb-4 text-sm text-brand-900/80">
            Sign in first so your purchase is saved to your account and works on your phone, laptop or any device.
          </p>
          <Link
            href={`/login?next=${encodeURIComponent(`${pathname}#tool`)}`}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-900"
          >
            <SignIn size={18} aria-hidden="true" /> Sign in to continue
          </Link>
        </>
      ) : (
        <>
          <p className="mb-4 text-sm text-brand-900/80">
            {access.mode === "accounts" ? `Saved to ${access.email}. Use it on any device you sign in on.` : "Choose an option:"}
          </p>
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
                  aria-label={`${p.label} for ${p.priceNaira} naira`}
                  className={`rounded-lg px-4 py-3 text-left transition-colors disabled:opacity-60 ${
                    featured ? "bg-brand-800 text-white hover:bg-brand-900" : "border border-brand-300 bg-white text-brand-950 hover:bg-brand-100"
                  }`}
                >
                  <div className="text-lg font-semibold">₦{p.priceNaira}</div>
                  <div className="text-sm font-semibold">{busy === id ? "Opening Paystack…" : p.label}</div>
                  <div className={`mt-0.5 text-xs ${featured ? "text-brand-100" : "text-brand-800"}`}>{p.note}</div>
                </button>
              );
            })}
          </div>
          {access.mode === "local" ? (
            <p className="mt-2 text-xs text-amber-800">Dev mode: accounts aren&apos;t set up, so buttons unlock on this device for testing.</p>
          ) : null}
        </>
      )}
      {error ? (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      <p className="mt-3 flex items-center gap-1.5 text-xs text-brand-900/80">
        <ShieldCheck size={14} aria-hidden="true" /> Secure payment by Paystack: card, bank transfer or USSD.
      </p>
    </section>
  );
}
