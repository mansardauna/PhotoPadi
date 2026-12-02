import { NextResponse } from "next/server";
import { currentUser, getEntitlements } from "@/lib/supabase/server";
import { accountsEnabled } from "@/lib/supabase/config";

// Who is signed in, and what they can do. Used by the editor and account page.
export async function GET() {
  if (!accountsEnabled) return NextResponse.json({ accounts: false, signedIn: false });
  const user = await currentUser();
  if (!user) return NextResponse.json({ accounts: true, signedIn: false });
  const e = await getEntitlements(user.id);
  const passActive = Boolean(e.passUntil && new Date(e.passUntil).getTime() > Date.now());
  return NextResponse.json({
    accounts: true,
    signedIn: true,
    email: user.email,
    credits: e.credits,
    passUntil: passActive ? e.passUntil : null,
    aiCredits: e.aiCredits,
    canDownload: passActive || e.credits > 0,
  });
}
