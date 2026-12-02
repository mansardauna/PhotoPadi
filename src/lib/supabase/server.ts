import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { SUPABASE_ANON_KEY, SUPABASE_URL, accountsEnabled } from "@/lib/supabase/config";

/** Supabase client acting as the signed-in user (reads the session cookie). */
export async function supabaseServer() {
  const store = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Called from a Server Component: the proxy refreshes the session instead.
        }
      },
    },
  });
}

/** The signed-in user, or null. */
export async function currentUser() {
  if (!accountsEnabled) return null;
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

/** Service-role client for trusted writes (purchases, credits). Server only. */
export function supabaseAdmin() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!accountsEnabled || !key) throw new Error("Supabase service role is not configured.");
  return createClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export type Entitlements = { credits: number; passUntil: string | null; aiCredits: number };

export async function getEntitlements(userId: string): Promise<Entitlements> {
  const { data } = await supabaseAdmin()
    .from("entitlements")
    .select("credits, pass_until, ai_credits")
    .eq("user_id", userId)
    .maybeSingle();
  return { credits: data?.credits ?? 0, passUntil: data?.pass_until ?? null, aiCredits: data?.ai_credits ?? 0 };
}
