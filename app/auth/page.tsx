"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, ShieldCheck, Wrench, HardHat, Lock, User, Mail, ArrowLeft } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { Role, ROLE_HOME } from "@/lib/auth";
import RobotCheck from "@/components/RobotCheck";
import AuthBackground from "@/components/AuthBackground";

const ROLE_OPTIONS: { role: Role; icon: typeof ShieldCheck; desc: string }[] = [
  { role: "admin", icon: ShieldCheck, desc: "Gestion des machines, utilisateurs et rapports" },
  { role: "employee", icon: HardHat, desc: "Suivi de l'état des machines en ligne" },
  { role: "technician", icon: Wrench, desc: "Tickets de maintenance assignés" },
];

type Tab = "signin" | "signup";
type SignupStep = "form" | "verify";

export default function LoginPage() {
  const router = useRouter();
  const { session, loading, startSignUp, confirmSignUp, resendCode, cancelSignUp, signIn } = useAuth();

  const [tab, setTab] = useState<Tab>("signin");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // sign in fields
  const [siEmail, setSiEmail] = useState("");
  const [siPassword, setSiPassword] = useState("");

  // sign up fields
  const [step, setStep] = useState<SignupStep>("form");
  const [suName, setSuName] = useState("");
  const [suEmail, setSuEmail] = useState("");
  const [suPassword, setSuPassword] = useState("");
  const [suConfirm, setSuConfirm] = useState("");
  const [suRole, setSuRole] = useState<Role | null>(null);
  const [verified, setVerified] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | undefined>(undefined);
  const [code, setCode] = useState("");

  useEffect(() => {
    if (!loading && session) {
      router.replace(ROLE_HOME[session.role]);
    }
  }, [loading, session, router]);

  function switchTab(t: Tab) {
    setTab(t);
    setError("");
    setInfo("");
  }

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const res = await signIn(siEmail, siPassword);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || "Impossible de se connecter.");
      return;
    }
  }

  async function handleSignUpSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (suPassword !== suConfirm) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    if (!suRole) {
      setError("Sélectionnez un rôle pour continuer.");
      return;
    }
    if (!verified) {
      setError("Veuillez confirmer que vous n'êtes pas un robot.");
      return;
    }
    setSubmitting(true);
    const res = await startSignUp(suName, suEmail, suPassword, suRole, captchaToken);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || "Impossible de créer le compte.");
      return;
    }
    if (res.devCode) {
      setInfo(`Mode démo — aucun service d'email n'est configuré. Votre code : ${res.devCode}`);
    } else {
      setInfo(`Un code de vérification a été envoyé à ${suEmail}.`);
    }
    setStep("verify");
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const res = await confirmSignUp(code);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || "Code incorrect.");
      return;
    }
    // AuthContext sets the session; the useEffect above will redirect
  }

  async function handleResend() {
    setError("");
    const res = await resendCode();
    if (res.devCode) {
      setInfo(`Mode démo — aucun service d'email n'est configuré. Nouveau code : ${res.devCode}`);
    } else {
      setInfo("Un nouveau code a été envoyé.");
    }
  }

  function backToForm() {
    cancelSignUp();
    setStep("form");
    setCode("");
    setError("");
    setInfo("");
  }

  if (loading || session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <p className="font-mono text-xs text-text-muted">Chargement…</p>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-10">
      <AuthBackground />

      <div className="relative z-10 w-full max-w-md rounded-lg border border-border bg-panel/95 p-8 backdrop-blur-sm">
        <div className="mb-6 flex items-center gap-2">
          <Activity size={22} className="text-accent" />
          <span className="font-display text-lg font-semibold tracking-tight text-text">PredictaLine</span>
        </div>

        {/* tabs */}
        <div className="mb-6 grid grid-cols-2 rounded-md border border-border bg-bg p-1">
          <button
            type="button"
            onClick={() => switchTab("signin")}
            className={`rounded-md py-2 text-sm font-medium transition-colors ${
              tab === "signin" ? "bg-accent text-bg" : "text-text-muted hover:text-text"
            }`}
          >
            Connexion
          </button>
          <button
            type="button"
            onClick={() => switchTab("signup")}
            className={`rounded-md py-2 text-sm font-medium transition-colors ${
              tab === "signup" ? "bg-accent text-bg" : "text-text-muted hover:text-text"
            }`}
          >
            Inscription
          </button>
        </div>

        {tab === "signin" ? (
          <>
            <h1 className="mb-1 font-display text-xl font-semibold text-text">Connexion</h1>
            <p className="mb-6 text-sm text-text-muted">Accédez à la plateforme de maintenance prédictive.</p>

            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-text-muted">Email</label>
                <div className="flex items-center gap-2 rounded-md border border-border bg-bg px-3 py-2.5 focus-within:border-accent">
                  <Mail size={15} className="text-text-muted" />
                  <input
                    type="email"
                    value={siEmail}
                    onChange={(e) => setSiEmail(e.target.value)}
                    placeholder="vous@exemple.com"
                    className="w-full bg-transparent text-sm text-text outline-none placeholder:text-text-muted"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-text-muted">Mot de passe</label>
                <div className="flex items-center gap-2 rounded-md border border-border bg-bg px-3 py-2.5 focus-within:border-accent">
                  <Lock size={15} className="text-text-muted" />
                  <input
                    type="password"
                    value={siPassword}
                    onChange={(e) => setSiPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-transparent text-sm text-text outline-none placeholder:text-text-muted"
                  />
                </div>
              </div>

              {error && (
                <p className="rounded-md border border-critical/40 bg-critical/10 px-3 py-2 text-xs text-critical">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-md bg-accent px-4 py-2.5 font-medium text-bg transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? "Connexion…" : "Se connecter"}
              </button>
            </form>
          </>
        ) : step === "form" ? (
          <>
            <h1 className="mb-1 font-display text-xl font-semibold text-text">Créer un compte</h1>
            <p className="mb-6 text-sm text-text-muted">Rejoignez la plateforme de maintenance prédictive.</p>

            <form onSubmit={handleSignUpSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-text-muted">Nom</label>
                <div className="flex items-center gap-2 rounded-md border border-border bg-bg px-3 py-2.5 focus-within:border-accent">
                  <User size={15} className="text-text-muted" />
                  <input
                    value={suName}
                    onChange={(e) => setSuName(e.target.value)}
                    placeholder="Votre nom"
                    className="w-full bg-transparent text-sm text-text outline-none placeholder:text-text-muted"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-text-muted">Email</label>
                <div className="flex items-center gap-2 rounded-md border border-border bg-bg px-3 py-2.5 focus-within:border-accent">
                  <Mail size={15} className="text-text-muted" />
                  <input
                    type="email"
                    value={suEmail}
                    onChange={(e) => setSuEmail(e.target.value)}
                    placeholder="vous@exemple.com"
                    className="w-full bg-transparent text-sm text-text outline-none placeholder:text-text-muted"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-text-muted">Mot de passe</label>
                  <div className="flex items-center gap-2 rounded-md border border-border bg-bg px-3 py-2.5 focus-within:border-accent">
                    <Lock size={15} className="text-text-muted" />
                    <input
                      type="password"
                      value={suPassword}
                      onChange={(e) => setSuPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-transparent text-sm text-text outline-none placeholder:text-text-muted"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-text-muted">Confirmer</label>
                  <div className="flex items-center gap-2 rounded-md border border-border bg-bg px-3 py-2.5 focus-within:border-accent">
                    <Lock size={15} className="text-text-muted" />
                    <input
                      type="password"
                      value={suConfirm}
                      onChange={(e) => setSuConfirm(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-transparent text-sm text-text outline-none placeholder:text-text-muted"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-text-muted">Rôle</label>
                <div className="grid grid-cols-1 gap-2">
                  {ROLE_OPTIONS.map(({ role: r, icon: Icon, desc }) => {
                    const active = suRole === r;
                    return (
                      <button
                        type="button"
                        key={r}
                        onClick={() => setSuRole(r)}
                        className={`flex items-center gap-3 rounded-md border px-3 py-2.5 text-left transition-colors ${
                          active ? "border-accent bg-accent-dim/30" : "border-border bg-bg hover:border-border-soft"
                        }`}
                      >
                        <Icon size={18} className={active ? "text-accent" : "text-text-muted"} />
                        <div>
                          <p className="text-sm font-medium text-text">
                            {r === "admin" ? "Administrateur" : r === "employee" ? "Opérateur" : "Technicien"}
                          </p>
                          <p className="text-xs text-text-muted">{desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-text-muted">Vérification</label>
                <RobotCheck
                  checked={verified}
                  onVerified={(v, token) => {
                    setVerified(v);
                    setCaptchaToken(token);
                  }}
                />
              </div>

              {error && (
                <p className="rounded-md border border-critical/40 bg-critical/10 px-3 py-2 text-xs text-critical">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-md bg-accent px-4 py-2.5 font-medium text-bg transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? "Envoi du code…" : "Continuer"}
              </button>
            </form>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={backToForm}
              className="mb-4 flex items-center gap-1.5 text-xs text-text-muted hover:text-text"
            >
              <ArrowLeft size={14} /> Retour
            </button>
            <h1 className="mb-1 font-display text-xl font-semibold text-text">Vérifiez votre email</h1>
            <p className="mb-6 text-sm text-text-muted">
              Entrez le code à 6 chiffres envoyé à <span className="text-text">{suEmail}</span>.
            </p>

            <form onSubmit={handleVerify} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-text-muted">Code de vérification</label>
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="123456"
                  inputMode="numeric"
                  className="w-full rounded-md border border-border bg-bg px-3 py-2.5 text-center font-mono text-lg tracking-[0.5em] text-text outline-none focus:border-accent"
                />
              </div>

              {info && (
                <p className="rounded-md border border-accent/40 bg-accent-dim/20 px-3 py-2 text-xs text-accent">
                  {info}
                </p>
              )}

              {error && (
                <p className="rounded-md border border-critical/40 bg-critical/10 px-3 py-2 text-xs text-critical">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || code.length !== 6}
                className="w-full rounded-md bg-accent px-4 py-2.5 font-medium text-bg transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? "Vérification…" : "Vérifier et créer le compte"}
              </button>

              <button
                type="button"
                onClick={handleResend}
                className="w-full text-center text-xs text-text-muted hover:text-accent"
              >
                Renvoyer le code
              </button>
            </form>
          </>
        )}

        {tab === "signin" && (
          <p className="mt-5 text-center text-xs text-text-muted">
            Pas encore de compte ?{" "}
            <button type="button" onClick={() => switchTab("signup")} className="text-accent hover:underline">
              Créer un compte
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
