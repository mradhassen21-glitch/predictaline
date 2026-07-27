import { createClient, SupabaseClient } from "@supabase/supabase-js";

// Server-only client using the service role key. NEVER import this file
// from a "use client" component — it must only run in API routes / server
// code, since the service role key can read/write everything and bypasses
// Row Level Security.
let client: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) return null; // not configured yet — callers should fall back gracefully

  if (!client) {
    client = createClient(url, key, {
      auth: { persistSession: false },
    });
  }
  return client;
}
