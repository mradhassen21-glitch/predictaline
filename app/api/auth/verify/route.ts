import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(req: NextRequest) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "not_configured" }, { status: 501 });
  }

  const { email, code } = await req.json();
  const normalizedEmail = (email || "").trim().toLowerCase();
  if (!normalizedEmail || !code) {
    return NextResponse.json({ error: "Email et code requis." }, { status: 400 });
  }

  const { data: pending, error: fetchError } = await supabase
    .from("pending_signups")
    .select("*")
    .eq("email", normalizedEmail)
    .maybeSingle();

  if (fetchError || !pending) {
    return NextResponse.json({ error: "Aucune inscription en attente pour cet email." }, { status: 404 });
  }
  if (new Date(pending.expires_at).getTime() < Date.now()) {
    await supabase.from("pending_signups").delete().eq("email", normalizedEmail);
    return NextResponse.json({ error: "Le code a expiré. Veuillez recommencer." }, { status: 410 });
  }
  if (pending.code !== String(code).trim()) {
    return NextResponse.json({ error: "Code de vérification incorrect." }, { status: 400 });
  }

  const { data: user, error: insertError } = await supabase
    .from("users")
    .insert({
      name: pending.name,
      email: pending.email,
      password_hash: pending.password_hash,
      role: pending.role,
    })
    .select("name, email, role")
    .single();

  if (insertError || !user) {
    return NextResponse.json({ error: "Erreur lors de la création du compte." }, { status: 500 });
  }

  await supabase.from("pending_signups").delete().eq("email", normalizedEmail);

  return NextResponse.json({ ok: true, session: { name: user.name, email: user.email, role: user.role } });
}
