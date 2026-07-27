# PredictaLine — connecting real services

The app works right now with zero setup (accounts save to your browser, verification
codes show on screen, robot check is simulated). Follow the steps below to make
everything real. You can do them in any order, one at a time.

## 1. Real database — Supabase (free)

1. Go to [supabase.com](https://supabase.com) → create a free account → **New project**
2. Once it's created, go to **SQL Editor** → **New query**
3. Open `supabase/schema.sql` in this project, copy the whole file, paste it in, click **Run**
   — this creates the `users`, `pending_signups`, `machines`, and `tickets` tables
4. Go to **Project Settings → API**. Copy:
   - **Project URL** → paste into `.env.local` as `SUPABASE_URL`
   - **service_role key** (not the `anon` one — keep this secret, never share it or put it in frontend code) → paste as `SUPABASE_SERVICE_ROLE_KEY`

## 2. Real emails — Resend (free tier: 100 emails/day)

1. Go to [resend.com](https://resend.com) → sign up
2. Go to **API Keys** → create one → paste into `.env.local` as `RESEND_API_KEY`
3. For testing, you can leave `RESEND_FROM_EMAIL` as the default `onboarding@resend.dev` —
   Resend lets you send from that address without verifying a domain, but it will only
   deliver to *your own* Resend account email while in test mode.
4. To send to any real address, verify your own domain under **Domains** in Resend,
   then update `RESEND_FROM_EMAIL` to an address on that domain (e.g. `PredictaLine <noreply@yourdomain.com>`)

## 3. Real robot check — Google reCAPTCHA v2 (free)

1. Go to [google.com/recaptcha/admin](https://www.google.com/recaptcha/admin) → register a new site
2. Choose **reCAPTCHA v2 → "I'm not a robot" Checkbox**
3. Add your domain(s) — include `localhost` while developing
4. Copy the **Site key** → paste into `.env.local` as `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`
5. Copy the **Secret key** → paste into `.env.local` as `RECAPTCHA_SECRET_KEY`

## Applying the env vars

- **Locally:** copy `.env.local.example` to `.env.local`, fill in the values, restart `npm run dev`
- **On Vercel:** go to your project → **Settings → Environment Variables** → add each one → redeploy

## Notes

- Nothing breaks if you only set up some of the three — each falls back to demo mode independently.
- `SUPABASE_SERVICE_ROLE_KEY` and `RECAPTCHA_SECRET_KEY` must **never** have the `NEXT_PUBLIC_` prefix —
  that prefix exposes a variable to the browser, which would leak these secrets.
- The `machines` and `tickets` tables are created by the schema but the app still reads
  mock data for those (`lib/mockData.ts`). Wiring those up to Supabase is a good next step
  once accounts are working — ask for it whenever you're ready.
