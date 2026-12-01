import { NextResponse } from "next/server";
import { PLANS, planForAmount } from "@/lib/plans";
import { signToken } from "@/lib/token";

// Verifies a Paystack transaction server-side before the client unlocks a download.
// Requires PAYSTACK_SECRET_KEY (never expose it to the browser).

const referencePattern = /^[A-Za-z0-9_.=-]{6,100}$/;

// Best-effort replay guard for one server instance. Use a database in production.
const seen = new Set<string>();

export async function POST(request: Request) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) {
    return NextResponse.json({ error: "Payments are not configured yet." }, { status: 503 });
  }

  let reference = "";
  try {
    const body = (await request.json()) as { reference?: unknown };
    reference = typeof body.reference === "string" ? body.reference : "";
  } catch {
    // handled below
  }
  if (!referencePattern.test(reference)) {
    return NextResponse.json({ error: "Invalid payment reference." }, { status: 400 });
  }
  if (seen.has(reference)) {
    return NextResponse.json({ error: "This payment has already been used." }, { status: 409 });
  }

  const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${secret}` },
    cache: "no-store",
  });
  if (!res.ok) {
    return NextResponse.json({ error: "We couldn't confirm this payment yet." }, { status: 402 });
  }
  const json = (await res.json()) as {
    data?: { status?: string; amount?: number; currency?: string; reference?: string };
  };
  const tx = json.data;
  if (!tx || tx.status !== "success" || tx.currency !== "NGN" || tx.reference !== reference) {
    return NextResponse.json({ error: "Payment was not successful." }, { status: 402 });
  }
  const plan = planForAmount(Number(tx.amount) || 0);
  if (!plan) {
    return NextResponse.json({ error: "Payment amount does not match a plan." }, { status: 402 });
  }
  seen.add(reference);
  let token: string | null = null;
  try {
    token = signToken({ ref: reference, plan, exp: Date.now() + PLANS[plan].validHours * 3600 * 1000 });
  } catch {
    token = null; // AI editing disabled until TOKEN_SECRET is set
  }
  return NextResponse.json({ ok: true, plan, token });
}
