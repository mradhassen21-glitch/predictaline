import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { sendVerificationEmail } from "@/lib/email";
import { verifyCaptcha } from "@/lib/captcha";
import { hashPassword, generateCode, Role } from "@/lib/auth";

const VALID_ROLES: Role[] = ["admin", "employee", "technician"];

export async function POST(req: NextRequest) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    // Supabase isn't configured yet — tell the client to use the local
    // fallback so the app keeps working during setup.
    return NextResponse.json({ error: "not_configured" }, { status: 501 });
  }

  const { name, email, password, role, captchaToken } = await req.json();
  const normalizedEmail = (email || "").trim().toLowerCase();

  if (!name?.trim() || !normalizedEmail || !password) {
    return NextResponse.json({ error: "Tous les champs sont requis." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return NextResponse.json({ error: "Adresse email invalide." }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json(
      { error: "Le mot de passe doit contenir au moins 6 caractères." },
      { status: 400 }
    );
  }
  if (!role || !VALID_ROLES.includes(role)) {
    return NextResponse.json({ error: "Rôle invalide." }, { status: 400 });
  }

  const captchaOk = await verifyCaptcha(captchaToken);
  if (!captchaOk) {
    return NextResponse.json({ error: "Vérification anti-robot échouée." }, { status: 400 });
  }

  const { data: existingUser } = await supabase
    .from("users")
    .select("id")
    .eq("email", normalizedEmail)
    .maybeSingle();
  if (existingUser) {
    return NextResponse.json({ error: "Un compte existe déjà avec cet email." }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const code = generateCode();

  // clear any previous pending signup for this email, then insert a fresh one
  await supabase.from("pending_signups").delete().eq("email", normalizedEmail);
  const { error: insertError } = await supabase.from("pending_signups").insert({
    name: name.trim(),
    email: normalizedEmail,
    password_hash: passwordHash,
    role,
    code,
  });
  if (insertError) {
    return NextResponse.json({ error: "Erreur lors de la création du compte." }, { status: 500 });
  }

  const emailResult = await sendVerificationEmail(normalizedEmail, name.trim(), code);
  return NextResponse.json({ ok: true, devCode: emailResult.devCode });
}
