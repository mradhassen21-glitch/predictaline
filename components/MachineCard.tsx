import Link from "next/link";
import { Machine } from "@/lib/types";
import StatusBadge from "./StatusBadge";
import HealthGauge from "./HealthGauge";

const BORDER_ACCENT: Record<Machine["status"], string> = {
  running: "hover:border-running/50",
  warning: "hover:border-warning/50",
  critical: "border-critical/40 hover:border-critical/70",
  stopped: "hover:border-border",
};

export default function MachineCard({ machine }: { machine: Machine }) {
  return (
    <Link
      href={`/machines/${machine.id}`}
      className={`group flex items-center justify-between gap-4 rounded-md border border-border bg-panel p-4 transition-colors ${BORDER_ACCENT[machine.status]}`}
    >
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center gap-2">
          <span className="font-mono text-[11px] text-text-muted">{machine.id}</span>
          <span className="text-text-muted">·</span>
          <span className="font-mono text-[11px] text-text-muted">{machine.line}</span>
        </div>
        <h3 className="truncate font-display text-sm font-medium text-text group-hover:text-accent">
          {machine.name}
        </h3>
        <div className="mt-2">
          <StatusBadge status={machine.status} />
        </div>
        <p className="mt-2 font-mono text-[11px] text-text-muted">
          RUL estimée : <span className="text-text">{machine.rulDays > 0 ? `${machine.rulDays} j` : "—"}</span>
        </p>
      </div>
      <HealthGauge score={machine.healthScore} status={machine.status} size={72} />
    </Link>
  );
}
