"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Session, Role, StoredUser, hashPassword, generateCode } from "@/lib/auth";

const SESSION_KEY = "predictaline_session";
const USERS_KEY = "predictaline_users"; // local fallback, used only if Supabase isn't configured yet

interface PendingSignup {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  code: string;
}

interface AuthContextValue {
  session: Session | null;
  loading: boolean;
  startSignUp: (
    name: string,
    email: string,
    password: string,
    role: Role,
    captchaToken?: string
  ) => Promise<{ ok: boolean; error?: string; devCode?: string }>;
  confirmSignUp: (code: string) => Promise<{ ok: boolean; error?: string }>;
  resendCode: () => Promise<{ ok: boolean; devCode?: string }>;
  cancelSignUp: () => void;
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// ---- local fallback storage (used only while Supabase env vars aren't set) ----
function getLocalUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as StoredUser[]) : [];
  } catch {
    return [];
  }
}
function saveLocalUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

async function postJson(url: string, body: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState<PendingSignup | null>(null);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null); // used with the server-backed flow

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) setSession(JSON.parse(raw));
    } catch {
      // ignore corrupted storage
    }
    setLoading(false);
  }, []);

  function persistSession(s: Session) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    setSession(s);
  }

  async function startSignUp(
    name: string,
    email: string,
    password: string,
    role: Role,
    captchaToken?: string
  ) {
    const normalizedEmail = email.trim().toLowerCase();

    // try the real backend first
    const { status, data } = await postJson("/api/auth/signup", {
      name,
      email: normalizedEmail,
      password,
      role,
      captchaToken,
    });

    if (status !== 501) {
      // Supabase is configured — use its response either way (success or a real error)
      if (data.ok) {
        setPendingEmail(normalizedEmail);
        return { ok: true, devCode: data.devCode };
      }
      return { ok: false, error: data.error || "Impossible de créer le compte." };
    }

    // --- fallback: Supabase not configured yet, use local demo storage ---
    if (!name.trim() || !normalizedEmail || !password) {
      return { ok: false, error: "Tous les champs sont requis." };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return { ok: false, error: "Adresse email invalide." };
    }
    if (password.length < 6) {
      return { ok: false, error: "Le mot de passe doit contenir au moins 6 caractères." };
    }
    const users = getLocalUsers();
    if (users.some((u) => u.email === normalizedEmail)) {
      return { ok: false, error: "Un compte existe déjà avec cet email." };
    }
    const code = generateCode();
    const passwordHash = await hashPassword(password);
    setPending({ name: name.trim(), email: normalizedEmail, passwordHash, role, code });
    console.log(`[demo mode] verification code for ${normalizedEmail}: ${code}`);
    return { ok: true, devCode: code };
  }

  async function resendCode() {
    if (pendingEmail) {
      const { data } = await postJson("/api/auth/resend", { email: pendingEmail });
      if (data.ok) return { ok: true, devCode: data.devCode };
      return { ok: false };
    }
    if (!pending) return { ok: false };
    const code = generateCode();
    setPending({ ...pending, code });
    console.log(`[demo mode] verification code for ${pending.email}: ${code}`);
    return { ok: true, devCode: code };
  }

  async function confirmSignUp(code: string) {
    if (pendingEmail) {
      const { data } = await postJson("/api/auth/verify", { email: pendingEmail, code });
      if (!data.ok) return { ok: false, error: data.error || "Code incorrect." };
      persistSession(data.session as Session);
      setPendingEmail(null);
      return { ok: true };
    }

    if (!pending) return { ok: false, error: "Aucune inscription en attente." };
    if (code.trim() !== pending.code) {
      return { ok: false, error: "Code de vérification incorrect." };
    }
    const users = getLocalUsers();
    const newUser: StoredUser = {
      name: pending.name,
      email: pending.email,
      passwordHash: pending.passwordHash,
      role: pending.role,
    };
    saveLocalUsers([...users, newUser]);
    persistSession({ name: newUser.name, role: newUser.role, email: newUser.email });
    setPending(null);
    return { ok: true };
  }

  function cancelSignUp() {
    setPending(null);
    setPendingEmail(null);
  }

  async function signIn(email: string, password: string) {
    const normalizedEmail = email.trim().toLowerCase();

    const { status, data } = await postJson("/api/auth/signin", { email: normalizedEmail, password });
    if (status !== 501) {
      if (data.ok) {
        persistSession(data.session as Session);
        return { ok: true };
      }
      return { ok: false, error: data.error || "Impossible de se connecter." };
    }

    // --- fallback: Supabase not configured yet ---
    if (!normalizedEmail || !password) {
      return { ok: false, error: "Email et mot de passe requis." };
    }
    const users = getLocalUsers();
    const user = users.find((u) => u.email === normalizedEmail);
    if (!user) {
      return { ok: false, error: "Aucun compte trouvé avec cet email." };
    }
    const passwordHash = await hashPassword(password);
    if (passwordHash !== user.passwordHash) {
      return { ok: false, error: "Mot de passe incorrect." };
    }
    persistSession({ name: user.name, role: user.role, email: user.email });
    return { ok: true };
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
  }

  return (
    <AuthContext.Provider
      value={{ session, loading, startSignUp, confirmSignUp, resendCode, cancelSignUp, signIn, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
