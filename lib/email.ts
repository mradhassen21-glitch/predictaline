// Sends the PredictaLine verification code by email via Resend.
// Falls back to "demo mode" (returns the code instead of emailing it) when
// RESEND_API_KEY isn't set, so the app keeps working before you configure it.
export async function sendVerificationEmail(
  email: string,
  name: string,
  code: string
): Promise<{ sent: boolean; devCode?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromAddress = process.env.RESEND_FROM_EMAIL || "PredictaLine <onboarding@resend.dev>";

  if (!apiKey) {
    console.log(`[demo mode] verification code for ${email}: ${code}`);
    return { sent: false, devCode: code };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: email,
        subject: "Votre code de vérification PredictaLine",
        html: `
          <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
            <p>Bonjour ${name || ""},</p>
            <p>Voici votre code de vérification PredictaLine :</p>
            <p style="font-size: 28px; letter-spacing: 8px; font-weight: bold; margin: 24px 0;">${code}</p>
            <p style="color: #666; font-size: 13px;">Ce code expire dans 15 minutes. Si vous n'avez pas demandé ce code, ignorez cet email.</p>
          </div>
        `,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("Resend API error:", errText);
      return { sent: false, devCode: code };
    }

    return { sent: true };
  } catch (err) {
    console.error("Failed to send email via Resend:", err);
    return { sent: false, devCode: code };
  }
}
