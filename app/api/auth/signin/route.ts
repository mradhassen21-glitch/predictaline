import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { hashPassword } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "not_configured" }, { status: 501 });
  }

  const { email, password } = await req.json();
  const normalizedEmail = (email || "").trim().toLowerCase();
  if (!normalizedEmail || !password) {
    return NextResponse.json({ error: "Email et mot de passe requis." }, { status: 400 });
  }

  const { data: user, error } = await supabase
    .from("users")
    .select("name, email, role, password_hash")
    .eq("email", normalizedEmail)
    .maybeSingle();

  if (error || !user) {
    return NextResponse.json({ error: "Aucun compte trouvé avec cet email." }, { status: 404 });
  }

  const passwordHash = await hashPassword(password);
  if (passwordHash !== user.password_hash) {
    return NextResponse.json({ error: "Mot de passe incorrect." }, { status: 401 });
  }

  return NextResponse.json({ ok: true, session: { name: user.name, email: user.email, role: user.role } });
}
