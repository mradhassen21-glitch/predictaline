-- PredictaLine — Supabase schema
-- Run this once in your Supabase project: Dashboard → SQL Editor → New query → paste → Run

-- accounts created through the app's Sign Up flow
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text unique not null,
  password_hash text not null,
  role text not null check (role in ('admin', 'employee', 'technician')),
  created_at timestamptz not null default now()
);

-- sign-ups waiting on email code verification (auto-expire after 15 min)
create table if not exists public.pending_signups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  password_hash text not null,
  role text not null check (role in ('admin', 'employee', 'technician')),
  code text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '15 minutes')
);

-- machines (ready for when you move off mock data — not wired up yet)
create table if not exists public.machines (
  id text primary key,
  name text not null,
  line text not null,
  type text not null,
  status text not null check (status in ('running', 'warning', 'critical', 'stopped')),
  health_score int not null,
  rul_days int not null,
  last_updated text not null,
  sensors jsonb not null default '{}'::jsonb
);

-- maintenance tickets (ready for when you move off mock data — not wired up yet)
create table if not exists public.tickets (
  id text primary key,
  machine_id text references public.machines(id),
  machine_name text not null,
  title text not null,
  severity text not null check (severity in ('low', 'medium', 'high', 'critical')),
  status text not null check (status in ('open', 'in_progress', 'resolved')),
  created_at text not null,
  assigned_to text
);

-- Row Level Security — locked down by default.
-- All reads/writes from this app go through server-side API routes using the
-- service role key, which bypasses RLS. That keeps password hashes and other
-- sensitive data unreachable from the browser's anon key.
alter table public.users enable row level security;
alter table public.pending_signups enable row level security;
alter table public.machines enable row level security;
alter table public.tickets enable row level security;

-- (optional) if you later fetch machines/tickets directly from the browser
-- with the anon key instead of an API route, you'll need policies like:
-- create policy "public read machines" on public.machines for select using (true);
-- create policy "public read tickets" on public.tickets for select using (true);
