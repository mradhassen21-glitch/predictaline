"use client";

import { useEffect, useState } from "react";
import { Users, Cpu, Plus, Loader2 } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import TopNav from "@/components/TopNav";
import AuthGuard from "@/components/AuthGuard";
import { MOCK_MACHINES } from "@/lib/mockData";
import { ROLE_LABELS, Role } from "@/lib/auth";

// shown only if Supabase isn't configured yet, so the page never looks empty
const MOCK_USERS = [
  { name: "Ingénieur Système", role: "Administrateur", email: "admin@predictaline.io" },
  { name: "K. Bensalem", role: "Technicien", email: "k.bensalem@predictaline.io" },
  { name: "A. Trabelsi", role: "Technicien", email: "a.trabelsi@predictaline.io" },
  { name: "S. Amri", role: "Opérateur", email: "s.amri@predictaline.io" },
];

interface DisplayUser {
  name: string;
  role: string;
  email: string;
}

function AdminSettingsView() {
  const [users, setUsers] = useState<DisplayUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [usingMock, setUsingMock] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadUsers() {
      try {
        const res = await fetch("/api/users");
        if (res.status === 501) {
          // Supabase not configured yet — fall back to mock data
          if (!cancelled) {
            setUsers(MOCK_USERS);
            setUsingMock(true);
          }
          return;
        }
        const data = await res.json();
        if (!cancelled) {
          setUsers(
            (data.users || []).map((u: { name: string; role: Role; email: string }) => ({
              name: u.name,
              role: ROLE_LABELS[u.role] || u.role,
              email: u.email,
            }))
          );
        }
      } catch {
        if (!cancelled) {
          setUsers(MOCK_USERS);
          setUsingMock(true);
        }
      } finally {
        if (!cancelled) setLoadingUsers(false);
      }
    }

    loadUsers();
    return () => {
      cancelled = true;
    };
  }, []);
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1">
        <TopNav title="Administration" subtitle="Gestion des machines, capteurs et utilisateurs" />
        <main className="space-y-8 p-8">
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-text-muted">
                <Cpu size={14} /> Machines ({MOCK_MACHINES.length})
              </h2>
              <button className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 font-mono text-xs text-text-muted hover:text-text">
                <Plus size={13} /> Ajouter une machine
              </button>
            </div>
            <div className="overflow-hidden rounded-md border border-border">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-panel text-text-muted">
                    <th className="px-4 py-2.5 font-mono text-[11px] font-normal uppercase tracking-wider">ID</th>
                    <th className="px-4 py-2.5 font-mono text-[11px] font-normal uppercase tracking-wider">Nom</th>
                    <th className="px-4 py-2.5 font-mono text-[11px] font-normal uppercase tracking-wider">Ligne</th>
                    <th className="px-4 py-2.5 font-mono text-[11px] font-normal uppercase tracking-wider">Type</th>
                    <th className="px-4 py-2.5 font-mono text-[11px] font-normal uppercase tracking-wider">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {MOCK_MACHINES.map((m) => (
                    <tr key={m.id} className="border-b border-border-soft bg-bg hover:bg-panel">
                      <td className="px-4 py-2.5 font-mono text-xs text-text-muted">{m.id}</td>
                      <td className="px-4 py-2.5 text-text">{m.name}</td>
                      <td className="px-4 py-2.5 font-mono text-xs text-text-muted">{m.line}</td>
                      <td className="px-4 py-2.5 font-mono text-xs text-text-muted">{m.type}</td>
                      <td className="px-4 py-2.5 font-mono text-xs text-text-muted capitalize">{m.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-text-muted">
                <Users size={14} /> Utilisateurs ({users.length})
              </h2>
              <button className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 font-mono text-xs text-text-muted hover:text-text">
                <Plus size={13} /> Ajouter un utilisateur
              </button>
            </div>
            {usingMock && (
              <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-warning">
                Données de démonstration — connectez Supabase pour voir les vrais comptes inscrits
              </p>
            )}
            <div className="overflow-hidden rounded-md border border-border">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-panel text-text-muted">
                    <th className="px-4 py-2.5 font-mono text-[11px] font-normal uppercase tracking-wider">Nom</th>
                    <th className="px-4 py-2.5 font-mono text-[11px] font-normal uppercase tracking-wider">Rôle</th>
                    <th className="px-4 py-2.5 font-mono text-[11px] font-normal uppercase tracking-wider">Email</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingUsers ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-6 text-center text-text-muted">
                        <Loader2 size={16} className="mx-auto animate-spin" />
                      </td>
                    </tr>
                  ) : users.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-6 text-center text-xs text-text-muted">
                        Aucun utilisateur inscrit pour le moment.
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u.email} className="border-b border-border-soft bg-bg hover:bg-panel">
                        <td className="px-4 py-2.5 text-text">{u.name}</td>
                        <td className="px-4 py-2.5 font-mono text-xs text-text-muted">{u.role}</td>
                        <td className="px-4 py-2.5 font-mono text-xs text-text-muted">{u.email}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default function AdminSettingsPage() {
  return (
    <AuthGuard allow={["admin"]}>
      <AdminSettingsView />
    </AuthGuard>
  );
}
