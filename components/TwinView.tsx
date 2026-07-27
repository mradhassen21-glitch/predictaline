"use client";

import { MachineStatus } from "@/lib/types";

const COLORS: Record<MachineStatus, string> = {
  running: "var(--status-running)",
  warning: "var(--status-warning)",
  critical: "var(--status-critical)",
  stopped: "var(--status-offline)",
};

export default function TwinView({ status, type }: { status: MachineStatus; type: string }) {
  const color = COLORS[status];
  const active = status !== "stopped";

  return (
    <div className="relative overflow-hidden rounded-md border border-border bg-panel">
      <div className="grid-backdrop absolute inset-0 opacity-40" />
      <div className="relative flex flex-col items-center justify-center gap-4 px-6 py-8">
        {/* machine silhouette */}
        <svg width="140" height="120" viewBox="0 0 140 120" fill="none">
          <rect x="20" y="40" width="100" height="60" rx="4" stroke={color} strokeWidth="2" fill="var(--panel-raised)" />
          <circle cx="45" cy="70" r="14" stroke={color} strokeWidth="2" fill="none" opacity={active ? 1 : 0.4}>
            {active && (
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0 45 70"
                to="360 45 70"
                dur={status === "critical" ? "0.6s" : status === "warning" ? "1.4s" : "2.2s"}
                repeatCount="indefinite"
              />
            )}
          </circle>
          <line x1="45" y1="56" x2="45" y2="70" stroke={color} strokeWidth="2" opacity={active ? 1 : 0.4} />
          <rect x="75" y="55" width="30" height="30" rx="2" stroke={color} strokeWidth="2" fill="none" opacity={active ? 1 : 0.4} />
          <line x1="20" y1="30" x2="120" y2="30" stroke={color} strokeWidth="2" />
          <line x1="30" y1="30" x2="30" y2="40" stroke={color} strokeWidth="2" />
          <line x1="70" y1="30" x2="70" y2="40" stroke={color} strokeWidth="2" />
          <line x1="110" y1="30" x2="110" y2="40" stroke={color} strokeWidth="2" />
        </svg>

        {/* live waveform strip */}
        <svg width="100%" height="36" viewBox="0 0 280 36" preserveAspectRatio="none" className="w-full">
          <polyline
            points={
              status === "critical"
                ? "0,18 20,4 30,32 40,10 55,26 70,6 85,30 100,14 115,22 130,2 145,32 160,12 175,20 190,8 205,28 220,16 235,4 250,26 265,10 280,18"
                : status === "warning"
                ? "0,18 20,12 30,24 40,14 55,20 70,10 85,22 100,16 115,20 130,12 145,24 160,14 175,18 190,12 205,22 220,16 235,14 250,20 265,16 280,18"
                : active
                ? "0,18 20,16 30,20 40,17 55,19 70,16 85,20 100,18 115,17 130,19 145,18 160,17 175,19 190,18 205,17 220,19 235,18 250,17 265,19 280,18"
                : "0,18 280,18"
            }
            fill="none"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeDasharray={active ? "6 3" : "0"}
            className={active ? "animate-trace" : ""}
          />
        </svg>

        <span className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
          Jumeau numérique — {type}
        </span>
      </div>
    </div>
  );
}
