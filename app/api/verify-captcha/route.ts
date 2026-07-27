import { NextRequest, NextResponse } from "next/server";

// Verifies a Google reCAPTCHA v2 token server-side (never trust a captcha
// result that only the browser checked). Used by the sign-up flow before
// an account is created.
export async function POST(req: NextRequest) {
  const { token } = await req.json();
  const secret = process.env.RECAPTCHA_SECRET_KEY;

  // not configured yet -> treat as passed so the demo flow (with the
  // simulated RobotCheck component) keeps working
  if (!secret) {
    return NextResponse.json({ success: true, demo: true });
  }

  if (!token) {
    return NextResponse.json({ success: false, error: "missing token" }, { status: 400 });
  }

  try {
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
    });
    const data = await res.json();
    return NextResponse.json({ success: !!data.success });
  } catch {
    return NextResponse.json({ success: false, error: "verification request failed" }, { status: 502 });
  }
}
