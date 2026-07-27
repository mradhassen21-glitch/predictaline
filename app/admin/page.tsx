"use client";

import Sidebar from "@/components/Sidebar";
import TopNav from "@/components/TopNav";
import MachineCard from "@/components/MachineCard";
import AuthGuard from "@/components/AuthGuard";
import { MOCK_MACHINES } from "@/lib/mockData";
import { useAuth } from "@/lib/AuthContext";

function AdminDashboard() {
  const { session } = useAuth();
  const counts = {
    running: MOCK_MACHINES.filter((m) => m.status === "running").length,
    warning: MOCK_MACHINES.filter((m) => m.status === "warning").length,
    critical: MOCK_MACHINES.filter((m) => m.status === "critical").length,
    stopped: MOCK_MACHINES.filter((m) => m.status === "stopped").length,
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1">
        <TopNav
          title="Tableau de bord — Administration"
          subtitle={`Bienvenue ${session?.name} · ${MOCK_MACHINES.length} machines suivies en temps réel`}
        />

        <div className="grid grid-cols-4 gap-3 px-8 pt-6">
          <StatTile label="En marche" value={counts.running} color="text-running" />
          <StatTile label="Alertes" value={counts.warning} color="text-warning" />
          <StatTile label="Critiques" value={counts.critical} color="text-critical" />
          <StatTile label="Arrêtées" value={counts.stopped} color="text-text-muted" />
        </div>

        <main className="grid grid-cols-1 gap-4 p-8 md:grid-cols-2 xl:grid-cols-3">
          {MOCK_MACHINES.map((m) => (
            <MachineCard key={m.id} machine={m} />
          ))}
        </main>
      </div>
    </div>
  );
}

function StatTile({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-md border border-border bg-panel px-4 py-3">
      <p className="font-mono text-[11px] uppercase tracking-wider text-text-muted">{label}</p>
      <p className={`mt-1 font-mono text-2xl font-semibold ${color}`}>{value}</p>
    </div>
  );
}

export default function AdminPage() {
  return (
    <AuthGuard allow={["admin"]}>
      <AdminDashboard />
    </AuthGuard>
  );
}
