"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Ticket, FileText, Settings, Activity } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { Role, ROLE_HOME } from "@/lib/auth";

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutGrid;
}

const NAV_BY_ROLE: Record<Role, NavItem[]> = {
  admin: [
    { href: "/admin", label: "Tableau de bord", icon: LayoutGrid },
    { href: "/tickets", label: "Tickets", icon: Ticket },
    { href: "/reports", label: "Rapports", icon: FileText },
    { href: "/admin/settings", label: "Administration", icon: Settings },
  ],
  employee: [
    { href: "/employee", label: "Tableau de bord", icon: LayoutGrid },
    { href: "/tickets", label: "Tickets", icon: Ticket },
  ],
  technician: [
    { href: "/technician", label: "Tableau de bord", icon: LayoutGrid },
    { href: "/tickets", label: "Tickets", icon: Ticket },
  ],
};

export default function Sidebar() {
  const pathname = usePathname();
  const { session } = useAuth();

  if (!session) return null;
  const nav = NAV_BY_ROLE[session.role];
  const home = ROLE_HOME[session.role];

  return (
    <aside className="flex h-screen w-56 flex-none flex-col border-r border-border bg-panel">
      <Link href={home} className="flex items-center gap-2 border-b border-border px-5 py-5">
        <Activity size={20} className="text-accent" />
        <span className="font-display text-[15px] font-semibold tracking-tight text-text">PredictaLine</span>
      </Link>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {nav.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                isActive
                  ? "bg-panel-raised text-text border border-border"
                  : "text-text-muted hover:bg-panel-raised hover:text-text border border-transparent"
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse-dot rounded-full bg-running" />
          <span className="font-mono text-[11px] text-text-muted">Ligne temps réel connectée</span>
        </div>
      </div>
    </aside>
  );
}
