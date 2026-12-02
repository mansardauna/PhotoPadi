import { NextResponse } from "next/server";
import { PLANS, planForAmount } from "@/lib/plans";
import { currentUser, getEntitlements, supabaseAdmin } from "@/lib/supabase/server";

// Verifies a Paystack payment server-side and adds it to the signed-in user's account.
// Requires PAYSTACK_SECRET_KEY and Supabase (see supabase/schema.sql).

const referencePattern = /^[A-Za-z0-9_.=-]{6,100}$/;

export async function POST(request: Request) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return NextResponse.json({ error: "Payments are not configured yet." }, { status: 503 });

  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Please sign in to buy." }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as { reference?: unknown };
  const reference = typeof body.reference === "string" ? body.reference : "";
  if (!referencePattern.test(reference)) {
    return NextResponse.json({ error: "Invalid payment reference." }, { status: 400 });
  }

  const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${secret}` },
    cache: "no-store",
  });
  if (!res.ok) return NextResponse.json({ error: "We couldn't confirm this payment yet." }, { status: 402 });
  const json = (await res.json()) as {
    data?: { status?: string; amount?: number; currency?: string; reference?: string };
  };
  const tx = json.data;
  if (!tx || tx.status !== "success" || tx.currency !== "NGN" || tx.reference !== reference) {
    return NextResponse.json({ error: "Payment was not successful." }, { status: 402 });
  }
  const plan = planForAmount(Number(tx.amount) || 0);
  if (!plan) return NextResponse.json({ error: "Payment amount does not match a plan." }, { status: 402 });

  const p = PLANS[plan];
  const { data: granted, error } = await supabaseAdmin().rpc("grant_purchase", {
    p_user: user.id,
    p_reference: reference,
    p_plan: plan,
    p_amount: Number(tx.amount),
    p_credits: p.downloads ?? 0,
    p_pass_hours: plan === "daypass" ? p.validHours : 0,
    p_ai: p.aiEdits,
  });
  if (error) return NextResponse.json({ error: "Couldn't save your purchase. Contact support." }, { status: 500 });
  if (!granted) return NextResponse.json({ error: "This payment has already been used." }, { status: 409 });

  return NextResponse.json({ ok: true, plan, entitlements: await getEntitlements(user.id) });
}
