"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell, BellOff } from "lucide-react";
import { MOCK_MACHINES } from "@/lib/mockData";
import StatusBadge from "@/components/StatusBadge";

const SEEN_KEY = "predictaline_seen_alerts";

function getSeenIds(): string[] {
  try {
    const raw = localStorage.getItem(SEEN_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);

  const alerts = MOCK_MACHINES.filter((m) => m.status === "warning" || m.status === "critical").sort(
    (a, b) => (a.status === "critical" ? -1 : 1) - (b.status === "critical" ? -1 : 1)
  );
  const unseenCount = alerts.filter((m) => !seenIds.includes(m.id)).length;
  const hasNewCritical = alerts.some((m) => m.status === "critical" && !seenIds.includes(m.id));

  useEffect(() => {
    setSeenIds(getSeenIds());
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  function toggleOpen() {
    const next = !open;
    setOpen(next);
    if (next) {
      // mark all currently-listed alerts as seen, clearing the badge
      const ids = Array.from(new Set([...seenIds, ...alerts.map((m) => m.id)]));
      setSeenIds(ids);
      localStorage.setItem(SEEN_KEY, JSON.stringify(ids));
    }
  }

  return (
    <div className="relative" ref={panelRef}>
      <button
        onClick={toggleOpen}
        className={`relative rounded-md border border-border bg-panel p-2 text-text-muted hover:text-text ${
          hasNewCritical ? "animate-pulse-dot" : ""
        }`}
        aria-label="Notifications"
      >
        <Bell size={16} />
        {unseenCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-critical px-1 font-mono text-[9px] font-semibold text-white">
            {unseenCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+8px)] z-20 w-80 rounded-md border border-border bg-panel shadow-xl">
          <div className="border-b border-border px-4 py-3">
            <p className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
              Alertes machines ({alerts.length})
            </p>
          </div>

          {alerts.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
              <BellOff size={20} className="text-text-muted" />
              <p className="text-xs text-text-muted">Aucune alerte — toutes les machines sont normales.</p>
            </div>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {alerts.map((m) => (
                <li key={m.id} className="border-b border-border-soft last:border-b-0">
                  <Link
                    href={`/machines/${m.id}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-panel-raised"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm text-text">{m.name}</p>
                      <p className="font-mono text-[11px] text-text-muted">maj {m.lastUpdated}</p>
                    </div>
                    <StatusBadge status={m.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
