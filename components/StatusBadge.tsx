import { MachineStatus } from "@/lib/types";

const CONFIG: Record<MachineStatus, { label: string; color: string; dot: string }> = {
  running: { label: "En marche", color: "text-running", dot: "bg-running" },
  warning: { label: "Alerte", color: "text-warning", dot: "bg-warning" },
  critical: { label: "Critique", color: "text-critical", dot: "bg-critical" },
  stopped: { label: "Arrêtée", color: "text-text-muted", dot: "bg-offline" },
};

export default function StatusBadge({ status }: { status: MachineStatus }) {
  const c = CONFIG[status];
  const pulsing = status === "warning" || status === "critical";
  return (
    <span className={`inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider ${c.color}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${c.dot} ${pulsing ? "animate-pulse-dot" : ""}`} />
      {c.label}
    </span>
  );
}
