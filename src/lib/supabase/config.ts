export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** True when accounts are set up. Without it, development falls back to device-only unlocks. */
export const accountsEnabled = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
