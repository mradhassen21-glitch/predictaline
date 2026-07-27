"use client";

import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import TopNav from "@/components/TopNav";
import AuthGuard from "@/components/AuthGuard";
import { useAuth } from "@/lib/AuthContext";
import { useTicketStore } from "@/lib/ticketsStore";
import { TicketSeverity, TicketStatus } from "@/lib/types";

const SEVERITY_COLOR: Record<TicketSeverity, string> = {
  low: "text-text-muted border-border",
  medium: "text-warning border-warning/40",
  high: "text-warning border-warning/40",
  critical: "text-critical border-critical/40",
};

const STATUS_OPTIONS: { value: TicketStatus; label: string }[] = [
  { value: "open", label: "Ouvert" },
  { value: "in_progress", label: "En cours" },
  { value: "resolved", label: "Résolu" },
];

function TicketsView() {
  const { session } = useAuth();
  const { tickets, updateStatus } = useTicketStore();
  const canEdit = session?.role === "admin" || session?.role === "technician";

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1">
        <TopNav
          title="Tickets de maintenance"
          subtitle={`${tickets.length} tickets · générés automatiquement selon seuils de risque${canEdit ? "" : " · lecture seule"}`}
        />

        <main className="p-8">
          <div className="overflow-hidden rounded-md border border-border">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-panel text-text-muted">
                  <th className="px-4 py-3 font-mono text-[11px] font-normal uppercase tracking-wider">Ticket</th>
                  <th className="px-4 py-3 font-mono text-[11px] font-normal uppercase tracking-wider">Machine</th>
                  <th className="px-4 py-3 font-mono text-[11px] font-normal uppercase tracking-wider">Description</th>
                  <th className="px-4 py-3 font-mono text-[11px] font-normal uppercase tracking-wider">Sévérité</th>
                  <th className="px-4 py-3 font-mono text-[11px] font-normal uppercase tracking-wider">Statut</th>
                  <th className="px-4 py-3 font-mono text-[11px] font-normal uppercase tracking-wider">Assigné</th>
                  <th className="px-4 py-3 font-mono text-[11px] font-normal uppercase tracking-wider">Créé</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t.id} className="border-b border-border-soft bg-bg hover:bg-panel">
                    <td className="px-4 py-3 font-mono text-xs text-text-muted">{t.id}</td>
                    <td className="px-4 py-3">
                      <Link href={`/machines/${t.machineId}`} className="text-text hover:text-accent">
                        {t.machineName}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-text-muted">{t.title}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${SEVERITY_COLOR[t.severity]}`}>
                        {t.severity}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {canEdit ? (
                        <select
                          value={t.status}
                          onChange={(e) => updateStatus(t.id, e.target.value as TicketStatus)}
                          className="rounded-md border border-border bg-panel px-2 py-1 font-mono text-xs text-text outline-none focus:border-accent"
                        >
                          {STATUS_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="font-mono text-xs text-text-muted">
                          {STATUS_OPTIONS.find((o) => o.value === t.status)?.label}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-text-muted">{t.assignedTo ?? "—"}</td>
                    <td className="px-4 py-3 font-mono text-xs text-text-muted">{t.createdAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
}

export default function TicketsPage() {
  return (
    <AuthGuard allow={["admin", "employee", "technician"]}>
      <TicketsView />
    </AuthGuard>
  );
}
