"use client";

import { useState } from "react";
import { Check, Loader2, ShieldQuestion } from "lucide-react";
import ReCAPTCHA from "react-google-recaptcha";

const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

export default function RobotCheck({
  checked,
  onVerified,
}: {
  checked: boolean;
  onVerified: (v: boolean, token?: string) => void;
}) {
  // real Google reCAPTCHA v2, once a site key is configured
  if (SITE_KEY) {
    return (
      <div className="flex justify-center">
        <ReCAPTCHA
          sitekey={SITE_KEY}
          theme="dark"
          onChange={(token) => onVerified(!!token, token || undefined)}
          onExpired={() => onVerified(false)}
        />
      </div>
    );
  }

  // fallback: simulated check for local development before a site key is added
  return <SimulatedRobotCheck checked={checked} onVerified={onVerified} />;
}

function SimulatedRobotCheck({
  checked,
  onVerified,
}: {
  checked: boolean;
  onVerified: (v: boolean, token?: string) => void;
}) {
  const [verifying, setVerifying] = useState(false);

  function handleClick() {
    if (checked || verifying) return;
    setVerifying(true);
    setTimeout(() => {
      setVerifying(false);
      onVerified(true, "demo-token");
    }, 900);
  }

  return (
    <div
      onClick={handleClick}
      role="checkbox"
      aria-checked={checked}
      className={`flex cursor-pointer items-center justify-between gap-3 rounded-md border px-4 py-3 transition-colors ${
        checked ? "border-running/50 bg-running/10" : "border-border bg-bg hover:border-border-soft"
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`flex h-5 w-5 flex-none items-center justify-center rounded border ${
            checked ? "border-running bg-running" : "border-text-muted"
          }`}
        >
          {verifying ? (
            <Loader2 size={13} className="animate-spin text-text-muted" />
          ) : checked ? (
            <Check size={13} className="text-bg" strokeWidth={3} />
          ) : null}
        </div>
        <span className="text-sm text-text">
          {checked ? "Vérifié — vous n'êtes pas un robot" : "Je ne suis pas un robot"}
        </span>
        <span className="rounded border border-border px-1.5 py-0.5 font-mono text-[9px] uppercase text-text-muted">
          démo
        </span>
      </div>
      <ShieldQuestion size={20} className="text-text-muted" />
    </div>
  );
}
