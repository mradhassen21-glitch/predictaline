"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import { Role, ROLE_HOME } from "@/lib/auth";

export default function AuthGuard({
  children,
  allow,
}: {
  children: React.ReactNode;
  allow: Role[];
}) {
  const { session, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!session) {
      router.replace("/auth");
      return;
    }
    if (!allow.includes(session.role)) {
      router.replace(ROLE_HOME[session.role]);
    }
  }, [session, loading, allow, router]);

  if (loading || !session || !allow.includes(session.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <p className="font-mono text-xs text-text-muted">Chargement…</p>
      </div>
    );
  }

  return <>{children}</>;
}
