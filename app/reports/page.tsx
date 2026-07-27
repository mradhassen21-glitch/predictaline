"use client";

import { FileText, Download } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import TopNav from "@/components/TopNav";
import AuthGuard from "@/components/AuthGuard";

const MOCK_REPORTS = [
  { id: "R-2026-06", title: "Rapport mensuel — Juin 2026", size: "1.2 Mo", date: "01/07/2026" },
  { id: "R-2026-05", title: "Rapport mensuel — Mai 2026", size: "1.1 Mo", date: "01/06/2026" },
  { id: "R-Q2-2026", title: "Synthèse trimestrielle — Q2 2026", size: "2.4 Mo", date: "05/07/2026" },
  { id: "R-2026-04", title: "Rapport mensuel — Avril 2026", size: "980 Ko", date: "01/05/2026" },
];

function ReportsView() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1">
        <TopNav title="Rapports" subtitle="Rapports de maintenance exportables au format PDF" />
        <main className="space-y-3 p-8">
          {MOCK_REPORTS.map((r) => (
            <div key={r.id} className="flex items-center justify-between rounded-md border border-border bg-panel p-4">
              <div className="flex items-center gap-3">
                <FileText size={18} className="text-accent" />
                <div>
                  <p className="text-sm font-medium text-text">{r.title}</p>
                  <p className="font-mono text-[11px] text-text-muted">{r.id} · {r.size} · {r.date}</p>
                </div>
              </div>
              <button className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 font-mono text-xs text-text-muted hover:text-text">
                <Download size={13} /> Télécharger
              </button>
            </div>
          ))}
        </main>
      </div>
    </div>
  );
}

export default function ReportsPage() {
  return (
    <AuthGuard allow={["admin"]}>
      <ReportsView />
    </AuthGuard>
  );
}
