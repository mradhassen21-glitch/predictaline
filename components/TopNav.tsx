"use client";

import { useRouter } from "next/navigation";
import { User, LogOut } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { ROLE_LABELS } from "@/lib/auth";
import NotificationBell from "@/components/NotificationBell";

export default function TopNav({ title, subtitle }: { title: string; subtitle?: string }) {
  const { session, logout } = useAuth();
  const router = useRouter();

  function handleLogout() {
    logout();
    router.push("/auth");
  }

  return (
    <header className="flex items-center justify-between border-b border-border bg-bg px-8 py-5">
      <div>
        <h1 className="font-display text-lg font-semibold text-text">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-text-muted">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-4">
        <NotificationBell />
        {session && (
          <div className="flex items-center gap-2 rounded-md border border-border bg-panel px-3 py-1.5">
            <User size={14} className="text-text-muted" />
            <div className="leading-tight">
              <p className="font-mono text-xs text-text">{session.name}</p>
              <p className="font-mono text-[10px] text-text-muted">{ROLE_LABELS[session.role]}</p>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          title="Se déconnecter"
          className="rounded-md border border-border bg-panel p-2 text-text-muted hover:text-critical hover:border-critical/40"
        >
          <LogOut size={16} />
        </button>
      </div>
    </header>
  );
}
