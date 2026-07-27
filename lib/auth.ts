export type Role = "admin" | "employee" | "technician";

export interface Session {
  name: string;
  role: Role;
  email: string;
}

// account record kept in localStorage (demo persistence, no real backend)
export interface StoredUser {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
}

// hash a password with SHA-256 (Web Crypto) so we never store plain text,
// even in this demo/localStorage-based persistence layer
export async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function generateCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Administrateur",
  employee: "Opérateur",
  technician: "Technicien",
};

export const ROLE_HOME: Record<Role, string> = {
  admin: "/admin",
  employee: "/employee",
  technician: "/technician",
};
