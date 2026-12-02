import { NextResponse } from "next/server";
import { currentUser, supabaseAdmin } from "@/lib/supabase/server";

// Uses one paid download (free while daily access is active).
export async function POST() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const { data, error } = await supabaseAdmin().rpc("consume_download", { p_user: user.id });
  if (error) return NextResponse.json({ error: "Couldn't check your access. Please try again." }, { status: 500 });
  if (data === "none") return NextResponse.json({ error: "No downloads left." }, { status: 402 });
  return NextResponse.json({ ok: true, via: data });
}
