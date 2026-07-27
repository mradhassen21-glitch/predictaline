import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

// Returns real registered users (name, email, role — never the password hash).
// If Supabase isn't configured yet, the caller falls back to mock data.
export async function GET() {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "not_configured" }, { status: 501 });
  }

  const { data, error } = await supabase
    .from("users")
    .select("name, email, role, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: "Erreur lors du chargement des utilisateurs." }, { status: 500 });
  }

  return NextResponse.json({ users: data });
}
