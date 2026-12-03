"use client";

import { ArrowLeft, EnvelopeSimple, GoogleLogo, SpinnerGap } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

const ERRORS: Record<string, string> = {
  google: "Google sign-in didn't finish. Please try again.",
  link: "That sign-in link has expired or was already used, or it was opened in a different browser. Enter the code from the email instead, or send a new email.",
};

export function LoginForm({ next, errorCode }: { next: string; errorCode?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(errorCode ? ERRORS[errorCode] ?? "" : "");
  const [info, setInfo] = useState("");
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const callback = () => `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  async function sendCode(e?: React.FormEvent) {
    e?.preventDefault();
    setError("");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    setBusy(true);
    const { error } = await supabaseBrowser().auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: { shouldCreateUser: true, emailRedirectTo: callback() },
    });
    setBusy(false);
    if (error) {
      if (error.status === 429 || /rate limit|security purposes/i.test(error.message)) {
        setCooldown(60);
        return setError("Too many emails sent. Please wait a minute and try again.");
      }
      return setError(error.message);
    }
    setStep("code");
    setCooldown(60);
    setInfo(`We emailed ${email}. Enter the code from the email, or tap the sign-in link in it. It may take a minute, so check Spam too.`);
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const token = code.replace(/\D/g, "");
    if (token.length < 6 || token.length > 10) return setError("Enter the code from your email.");
    setBusy(true);
    const { error } = await supabaseBrowser().auth.verifyOtp({ email: email.trim().toLowerCase(), token, type: "email" });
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
      options: { redirectTo: callback() },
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
            Code from the email
          </label>
          <input
            id="login-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={10}
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            aria-describedby="login-info"
            className="w-full rounded-lg border border-slate-300 px-3 py-3 text-center text-2xl tracking-[0.35em] focus:border-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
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
            onClick={() => sendCode()}
            disabled={busy || cooldown > 0}
            className="block text-sm font-medium text-brand-800 hover:underline disabled:text-slate-400 disabled:no-underline"
          >
            {cooldown > 0 ? `Send a new email in ${cooldown}s` : "Send a new email"}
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
