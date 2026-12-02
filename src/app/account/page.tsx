import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Camera, Clock, MagicWand, Receipt, SignOut } from "@phosphor-icons/react/dist/ssr";
import { PLANS } from "@/lib/plans";
import { accountsEnabled } from "@/lib/supabase/config";
import { currentUser, getEntitlements, supabaseServer } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" });

export default async function AccountPage() {
  if (!accountsEnabled) redirect("/");
  const user = await currentUser();
  if (!user) redirect("/login?next=/account");

  const e = await getEntitlements(user.id);
  const { data: purchases } = await (await supabaseServer())
    .from("purchases")
    .select("reference, plan, amount_kobo, created_at")
    .order("created_at", { ascending: false })
    .limit(20);
  const passActive = e.passUntil !== null && new Date(e.passUntil) > new Date();

  const stats = [
    { Icon: Camera, label: "Clean photos left", value: passActive ? "Unlimited" : String(e.credits) },
    { Icon: Clock, label: "Daily access", value: passActive ? `Until ${fmt(e.passUntil!)}` : "Not active" },
    { Icon: MagicWand, label: "AI edits left", value: String(e.aiCredits) },
  ];

  return (
    <section className="mx-auto max-w-3xl px-5 py-14 sm:py-20" aria-labelledby="account-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 id="account-title" className="text-3xl font-semibold tracking-tight text-slate-950">
            Your account
          </h1>
          <p className="mt-1 text-slate-600">
            Signed in as <span className="font-medium text-slate-900">{user.email}</span>
          </p>
        </div>
        <form action="/auth/signout" method="post">
          <button className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50">
            <SignOut size={16} aria-hidden="true" /> Sign out
          </button>
        </form>
      </div>

      <dl className="mt-8 grid gap-3 sm:grid-cols-3">
        {stats.map(({ Icon, label, value }) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-5">
            <Icon size={24} weight="duotone" className="text-brand-700" aria-hidden="true" />
            <dt className="mt-3 text-sm text-slate-600">{label}</dt>
            <dd className="mt-1 text-lg font-semibold text-slate-950">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/#tool" className="rounded-lg bg-brand-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-900">
          Make a photo
        </Link>
        <Link href="/signature" className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50">
          Resize a signature
        </Link>
      </div>

      <h2 className="mt-12 flex items-center gap-2 text-lg font-semibold text-slate-950">
        <Receipt size={20} weight="duotone" className="text-brand-700" aria-hidden="true" /> Payments
      </h2>
      {purchases && purchases.length ? (
        <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Your payments</caption>
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-medium">Date</th>
                <th scope="col" className="px-4 py-2.5 font-medium">Plan</th>
                <th scope="col" className="px-4 py-2.5 font-medium">Amount</th>
                <th scope="col" className="px-4 py-2.5 font-medium">Reference</th>
              </tr>
            </thead>
            <tbody>
              {purchases.map((p) => (
                <tr key={p.reference} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-2.5">{fmt(p.created_at)}</td>
                  <td className="px-4 py-2.5">{PLANS[p.plan as keyof typeof PLANS]?.label ?? p.plan}</td>
                  <td className="px-4 py-2.5">₦{(p.amount_kobo / 100).toLocaleString("en-NG")}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-slate-500">{p.reference}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-3 text-sm text-slate-600">No payments yet. ₦300 gets you 5 clean photos; ₦500 gets daily access.</p>
      )}
    </section>
  );
}
