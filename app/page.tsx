"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Activity, Gauge, BellRing, ClipboardList, ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { ROLE_HOME } from "@/lib/auth";
import AuthBackground from "@/components/AuthBackground";

const HIGHLIGHTS = [
  {
    icon: Gauge,
    title: "Suivi en temps réel",
    desc: "Surveillez l'état et le score de santé de chaque machine en continu.",
  },
  {
    icon: BellRing,
    title: "Alertes prédictives",
    desc: "Anticipez les pannes grâce à la détection précoce des anomalies.",
  },
  {
    icon: ClipboardList,
    title: "Suivi des interventions",
    desc: "Créez, assignez et suivez les tickets de maintenance jusqu'à leur résolution.",
  },
];

export default function LandingPage() {
  const router = useRouter();
  const { session, loading } = useAuth();

  useEffect(() => {
    if (!loading && session) {
      router.replace(ROLE_HOME[session.role]);
    }
  }, [loading, session, router]);

  if (loading || session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <p className="font-mono text-xs text-text-muted">Chargement…</p>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-16">
      <AuthBackground />

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center">
        <div className="mb-6 flex items-center gap-2.5">
          <Activity size={30} className="text-accent" />
          <span className="font-display text-2xl font-semibold tracking-tight text-text">
            PredictaLine
          </span>
        </div>

        <h1 className="mb-4 font-display text-3xl font-semibold leading-tight text-text sm:text-4xl">
          La maintenance prédictive,
          <br />
          simplifiée.
        </h1>

        <p className="mb-10 max-w-lg text-sm leading-relaxed text-text-muted sm:text-base">
          PredictaLine centralise la surveillance de vos machines industrielles : état en
          temps réel, jumeau numérique, alertes précoces et gestion des interventions —
          tout au même endroit.
        </p>

        <button
          onClick={() => router.push("/auth")}
          className="group mb-14 flex items-center gap-2 rounded-md bg-accent px-8 py-3.5 font-medium text-bg transition-opacity hover:opacity-90"
        >
          Commencer
          <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
        </button>

        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
          {HIGHLIGHTS.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-lg border border-border bg-panel/80 p-5 text-left backdrop-blur-sm"
            >
              <Icon size={20} className="mb-3 text-accent" />
              <p className="mb-1 text-sm font-medium text-text">{title}</p>
              <p className="text-xs leading-relaxed text-text-muted">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
