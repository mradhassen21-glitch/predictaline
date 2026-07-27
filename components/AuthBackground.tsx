export default function AuthBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-bg">
      {/* faint industrial grid, matches the rest of the app */}
      <div className="grid-backdrop absolute inset-0 opacity-40" />

      {/* soft radial glow behind the card */}
      <div
        className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, var(--accent) 0%, transparent 70%)" }}
      />

      {/* animated signal traces, echoing the logo's activity waveform */}
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 1200 800">
        <defs>
          <linearGradient id="traceFade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0" />
            <stop offset="50%" stopColor="var(--accent)" stopOpacity="0.5" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          className="animate-trace"
          d="M0,180 L260,180 L300,120 L340,240 L380,180 L1200,180"
          fill="none"
          stroke="url(#traceFade)"
          strokeWidth="1.5"
          strokeDasharray="8 6"
        />
        <path
          className="animate-trace"
          style={{ animationDuration: "2.4s", animationDirection: "reverse" }}
          d="M0,620 L860,620 L900,560 L940,680 L980,620 L1200,620"
          fill="none"
          stroke="url(#traceFade)"
          strokeWidth="1.5"
          strokeDasharray="8 6"
        />
        <path
          className="animate-trace"
          style={{ animationDuration: "3s" }}
          d="M0,420 L120,420 L150,380 L180,460 L210,420 L1200,420"
          fill="none"
          stroke="url(#traceFade)"
          strokeWidth="1"
          strokeDasharray="6 8"
          opacity="0.6"
        />
      </svg>

      {/* slow-drifting status dots, like sensors coming online */}
      <div className="absolute inset-0">
        {[
          { top: "18%", left: "12%", delay: "0s" },
          { top: "72%", left: "22%", delay: "0.6s" },
          { top: "30%", left: "82%", delay: "1.1s" },
          { top: "64%", left: "88%", delay: "1.6s" },
          { top: "85%", left: "50%", delay: "2.1s" },
        ].map((dot, i) => (
          <span
            key={i}
            className="animate-pulse-dot absolute h-1.5 w-1.5 rounded-full bg-accent"
            style={{ top: dot.top, left: dot.left, animationDelay: dot.delay }}
          />
        ))}
      </div>
    </div>
  );
}
