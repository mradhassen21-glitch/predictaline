import { notFound } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import TopNav from "@/components/TopNav";
import StatusBadge from "@/components/StatusBadge";
import HealthGauge from "@/components/HealthGauge";
import TwinView from "@/components/TwinView";
import SensorChart from "@/components/SensorChart";
import AuthGuard from "@/components/AuthGuard";
import BackLink from "@/components/BackLink";
import { getMachineById } from "@/lib/mockData";

export default async function MachineDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const machine = getMachineById(id);
  if (!machine) notFound();

  return (
    <AuthGuard allow={["admin", "employee", "technician"]}>
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1">
        <TopNav title={machine.name} subtitle={`${machine.id} · ${machine.line} · maj ${machine.lastUpdated}`} />

        <main className="p-8">
          <BackLink />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Twin + status column */}
            <div className="space-y-4 lg:col-span-1">
              <TwinView status={machine.status} type={machine.type} />

              <div className="flex items-center justify-between rounded-md border border-border bg-panel p-4">
                <div>
                  <StatusBadge status={machine.status} />
                  <p className="mt-2 font-mono text-[11px] text-text-muted">
                    RUL estimée : <span className="text-text">{machine.rulDays > 0 ? `${machine.rulDays} jours` : "—"}</span>
                  </p>
                </div>
                <HealthGauge score={machine.healthScore} status={machine.status} size={80} />
              </div>

              {machine.status === "critical" && (
                <div className="rounded-md border border-critical/40 bg-critical/10 p-4">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-critical">Ticket auto-généré</p>
                  <p className="mt-1 text-sm text-text">
                    Vibration anormale détectée — seuil critique dépassé. Intervention recommandée sous 24h.
                  </p>
                </div>
              )}
            </div>

            {/* Sensor charts */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-2">
              <SensorChart data={machine.sensors.vibration} label="Vibration" unit="mm/s" color="var(--accent)" />
              <SensorChart data={machine.sensors.temperature} label="Température" unit="°C" color="var(--status-warning)" />
              <SensorChart data={machine.sensors.current} label="Courant" unit="A" color="var(--status-running)" />
              <SensorChart data={machine.sensors.rpm} label="Vitesse" unit="RPM" color="#a78bfa" />
            </div>
          </div>
        </main>
      </div>
    </div>
    </AuthGuard>
  );
}
