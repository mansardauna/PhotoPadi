import { NextResponse } from "next/server";
import { PLANS, type PlanId } from "@/lib/plans";
import { signToken } from "@/lib/token";

// Development only: issues a test token so AI editing can be tried without Paystack.
export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const { plan } = (await request.json().catch(() => ({}))) as { plan?: PlanId };
  const p: PlanId = plan === "daypass" ? "daypass" : "single";
  try {
    const token = signToken({ ref: `dev-${Date.now()}`, plan: p, exp: Date.now() + PLANS[p].validHours * 3600 * 1000 });
    return NextResponse.json({ token });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "No token" }, { status: 503 });
  }
}
