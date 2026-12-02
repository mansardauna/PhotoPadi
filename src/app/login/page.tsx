import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/app/login/login-form";
import { accountsEnabled } from "@/lib/supabase/config";
import { currentUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to PhotoFit with your email or Google to use your photo packs on any device.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/login" },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/account";
  if (await currentUser()) redirect(safeNext);

  return (
    <section className="mx-auto max-w-md px-5 py-14 sm:py-20">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Sign in to PhotoFit</h1>
      <p className="mt-2 text-slate-600">
        Your packs and daily access are saved to your account, so you can use them on your phone, laptop or any device.
      </p>
      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
        {accountsEnabled ? (
          <LoginForm next={safeNext} googleError={error === "google"} />
        ) : (
          <p className="text-sm text-slate-600">Accounts aren&apos;t set up yet. Please check back soon.</p>
        )}
      </div>
      <p className="mt-6 text-xs text-slate-500">
        By signing in you agree to our{" "}
        <Link href="/terms" className="underline">
          terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="underline">
          privacy policy
        </Link>
        . No password needed.
      </p>
    </section>
  );
}
