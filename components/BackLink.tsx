"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { ROLE_HOME } from "@/lib/auth";

export default function BackLink() {
  const { session } = useAuth();
  const href = session ? ROLE_HOME[session.role] : "/auth";

  return (
    <Link href={href} className="mb-6 inline-flex items-center gap-1.5 font-mono text-xs text-text-muted hover:text-text">
      <ArrowLeft size={14} /> Retour au tableau de bord
    </Link>
  );
}
