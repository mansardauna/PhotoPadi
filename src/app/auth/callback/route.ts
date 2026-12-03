import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

// Sign-in links land here: Google, and the link in the sign-in email.
// - ?code=...                 PKCE code (Google, or an email link opened in the same browser)
// - ?token_hash=...&type=...  email link from a template using {{ .TokenHash }} (works on any device)
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const next = url.searchParams.get("next") ?? "/account";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/account";
  const supabase = await supabaseServer();

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) return NextResponse.redirect(new URL(safeNext, url.origin));
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safeNext, url.origin));
  }

  const failed = tokenHash || url.searchParams.get("error_code") || !code ? "link" : "google";
  const back = new URL("/login", url.origin);
  back.searchParams.set("error", failed);
  if (safeNext !== "/account") back.searchParams.set("next", safeNext);
  return NextResponse.redirect(back);
}
