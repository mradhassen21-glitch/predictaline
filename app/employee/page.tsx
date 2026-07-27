"use client";

import Sidebar from "@/components/Sidebar";
import TopNav from "@/components/TopNav";
import MachineCard from "@/components/MachineCard";
import AuthGuard from "@/components/AuthGuard";
import { MOCK_MACHINES } from "@/lib/mockData";
import { useAuth } from "@/lib/AuthContext";

function EmployeeDashboard() {
  const { session } = useAuth();
  const attention = MOCK_MACHINES.filter((m) => m.status === "warning" || m.status === "critical");

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1">
        <TopNav
          title="Suivi des machines"
          subtitle={`Bienvenue ${session?.name} · vue opérateur — lecture seule`}
        />

        {attention.length > 0 && (
          <div className="mx-8 mt-6 rounded-md border border-warning/40 bg-warning/10 px-4 py-3">
            <p className="font-mono text-[11px] uppercase tracking-wider text-warning">
              {attention.length} machine(s) nécessitent une attention
            </p>
          </div>
        )}

        <main className="grid grid-cols-1 gap-4 p-8 md:grid-cols-2 xl:grid-cols-3">
          {MOCK_MACHINES.map((m) => (
            <MachineCard key={m.id} machine={m} />
          ))}
        </main>
      </div>
    </div>
  );
}

export default function EmployeePage() {
  return (
    <AuthGuard allow={["employee"]}>
      <EmployeeDashboard />
    </AuthGuard>
  );
}
