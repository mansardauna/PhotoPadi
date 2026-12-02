"use client";

import { ArrowLeft, EnvelopeSimple, GoogleLogo, SpinnerGap } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

export function LoginForm({ next, googleError }: { next: string; googleError: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(googleError ? "Google sign-in didn't finish. Please try again." : "");
  const [info, setInfo] = useState("");

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    setBusy(true);
    const { error } = await supabaseBrowser().auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    setBusy(false);
    if (error) return setError(error.message);
    setStep("code");
    setInfo(`We sent a 6-digit code to ${email}. It may take a minute; check your spam folder too.`);
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const token = code.replace(/\D/g, "");
    if (token.length !== 6) return setError("Enter the 6-digit code from your email.");
    setBusy(true);
    const { error } = await supabaseBrowser().auth.verifyOtp({ email, token, type: "email" });
    setBusy(false);
    if (error) return setError("That code didn't work. Check it, or send a new one.");
    router.replace(next);
    router.refresh();
  }

  async function google() {
    setError("");
    setBusy(true);
    const { error } = await supabaseBrowser().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    if (error) {
      setBusy(false);
      setError(error.message);
    }
  }

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={google}
        disabled={busy}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50 disabled:opacity-60"
      >
        <GoogleLogo size={20} weight="bold" aria-hidden="true" /> Continue with Google
      </button>

      <div className="flex items-center gap-3 text-xs text-slate-500" aria-hidden="true">
        <span className="h-px flex-1 bg-slate-200" /> or use your email <span className="h-px flex-1 bg-slate-200" />
      </div>

      {step === "email" ? (
        <form onSubmit={sendCode} className="space-y-3" noValidate>
          <label htmlFor="login-email" className="block text-sm font-semibold text-slate-900">
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            aria-describedby={error ? "login-error" : undefined}
            className="w-full rounded-lg border border-slate-300 px-3 py-3 text-base focus:border-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
          />
          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-800 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-900 disabled:opacity-60"
          >
            {busy ? <SpinnerGap size={18} className="animate-spin" aria-hidden="true" /> : <EnvelopeSimple size={18} aria-hidden="true" />}
            Email me a code
          </button>
        </form>
      ) : (
        <form onSubmit={verify} className="space-y-3" noValidate>
          <label htmlFor="login-code" className="block text-sm font-semibold text-slate-900">
            6-digit code
          </label>
          <input
            id="login-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={6}
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            aria-describedby="login-info"
            className="w-full rounded-lg border border-slate-300 px-3 py-3 text-center text-2xl tracking-[0.5em] focus:border-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
          />
          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-800 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-900 disabled:opacity-60"
          >
            {busy ? <SpinnerGap size={18} className="animate-spin" aria-hidden="true" /> : null}
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setStep("email");
              setCode("");
              setInfo("");
            }}
            className="inline-flex items-center gap-1 text-sm font-medium text-brand-800 hover:underline"
          >
            <ArrowLeft size={14} aria-hidden="true" /> Use a different email
          </button>
        </form>
      )}

      <div aria-live="polite">
        {info ? (
          <p id="login-info" className="rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-900">
            {info}
          </p>
        ) : null}
        {error ? (
          <p id="login-error" role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
