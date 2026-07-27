import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { sendVerificationEmail } from "@/lib/email";
import { generateCode } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "not_configured" }, { status: 501 });
  }

  const { email } = await req.json();
  const normalizedEmail = (email || "").trim().toLowerCase();
  if (!normalizedEmail) {
    return NextResponse.json({ error: "Email requis." }, { status: 400 });
  }

  const { data: pending } = await supabase
    .from("pending_signups")
    .select("*")
    .eq("email", normalizedEmail)
    .maybeSingle();

  if (!pending) {
    return NextResponse.json({ error: "Aucune inscription en attente pour cet email." }, { status: 404 });
  }

  const code = generateCode();
  await supabase
    .from("pending_signups")
    .update({ code, expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString() })
    .eq("email", normalizedEmail);

  const emailResult = await sendVerificationEmail(normalizedEmail, pending.name, code);
  return NextResponse.json({ ok: true, devCode: emailResult.devCode });
}
