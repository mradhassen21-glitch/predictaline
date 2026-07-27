"use client";

import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import TopNav from "@/components/TopNav";
import AuthGuard from "@/components/AuthGuard";
import { useAuth } from "@/lib/AuthContext";
import { useTicketStore } from "@/lib/ticketsStore";
import { TicketStatus } from "@/lib/types";

const STATUS_OPTIONS: { value: TicketStatus; label: string }[] = [
  { value: "open", label: "Ouvert" },
  { value: "in_progress", label: "En cours" },
  { value: "resolved", label: "Résolu" },
];

const SEVERITY_COLOR: Record<string, string> = {
  low: "text-text-muted border-border",
  medium: "text-warning border-warning/40",
  high: "text-warning border-warning/40",
  critical: "text-critical border-critical/40",
};

function TechnicianDashboard() {
  const { session } = useAuth();
  const { tickets, updateStatus, assignTo } = useTicketStore();
  const queue = tickets.filter((t) => t.status !== "resolved");
  const resolved = tickets.filter((t) => t.status === "resolved");

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1">
        <TopNav
          title="File de tickets"
          subtitle={`Bienvenue ${session?.name} · ${queue.length} tickets à traiter`}
        />

        <main className="space-y-6 p-8">
          <div>
            <h2 className="mb-3 font-mono text-[11px] uppercase tracking-wider text-text-muted">
              À traiter ({queue.length})
            </h2>
            <div className="space-y-3">
              {queue.map((t) => (
                <div key={t.id} className="rounded-md border border-border bg-panel p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="mb-1 flex items-center gap-2">
                        <span className="font-mono text-[11px] text-text-muted">{t.id}</span>
                        <span
                          className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${SEVERITY_COLOR[t.severity]}`}
                        >
                          {t.severity}
                        </span>
                        <span className="font-mono text-[11px] text-text-muted">{t.createdAt}</span>
                      </div>
                      <Link href={`/machines/${t.machineId}`} className="font-display text-sm font-medium text-text hover:text-accent">
                        {t.machineName}
                      </Link>
                      <p className="mt-1 text-sm text-text-muted">{t.title}</p>
                    </div>

                    <div className="flex flex-none flex-col items-end gap-2">
                      <select
                        value={t.status}
                        onChange={(e) => updateStatus(t.id, e.target.value as TicketStatus)}
                        className="rounded-md border border-border bg-bg px-2 py-1.5 font-mono text-xs text-text outline-none focus:border-accent"
                      >
                        {STATUS_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                      {!t.assignedTo && (
                        <button
                          onClick={() => session && assignTo(t.id, session.name)}
                          className="font-mono text-[11px] text-accent hover:underline"
                        >
                          M&apos;assigner ce ticket
                        </button>
                      )}
                      {t.assignedTo && (
                        <span className="font-mono text-[11px] text-text-muted">Assigné : {t.assignedTo}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {queue.length === 0 && (
                <p className="rounded-md border border-border bg-panel p-4 text-sm text-text-muted">
                  Aucun ticket en attente. 🎉
                </p>
              )}
            </div>
          </div>

          {resolved.length > 0 && (
            <div>
              <h2 className="mb-3 font-mono text-[11px] uppercase tracking-wider text-text-muted">
                Résolus ({resolved.length})
              </h2>
              <div className="space-y-2">
                {resolved.map((t) => (
                  <div key={t.id} className="flex items-center justify-between rounded-md border border-border-soft bg-bg px-4 py-2.5 opacity-70">
                    <span className="font-mono text-xs text-text-muted">{t.id}</span>
                    <span className="text-sm text-text-muted">{t.machineName} — {t.title}</span>
                    <span className="font-mono text-[11px] text-running">Résolu</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default function TechnicianPage() {
  return (
    <AuthGuard allow={["technician"]}>
      <TechnicianDashboard />
    </AuthGuard>
  );
}
