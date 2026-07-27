"use client";

import { MachineStatus } from "@/lib/types";

const COLORS: Record<MachineStatus, string> = {
  running: "var(--status-running)",
  warning: "var(--status-warning)",
  critical: "var(--status-critical)",
  stopped: "var(--status-offline)",
};

export default function HealthGauge({
  score,
  status,
  size = 96,
}: {
  score: number;
  status: MachineStatus;
  size?: number;
}) {
  const stroke = size * 0.09;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.max(0, Math.min(100, score)) / 100) * c;
  const color = COLORS[status];

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--border)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="font-mono font-semibold text-text" style={{ fontSize: size * 0.24 }}>
          {score}
        </span>
        <span className="font-mono text-[9px] uppercase tracking-wider text-text-muted">santé</span>
      </div>
    </div>
  );
}
