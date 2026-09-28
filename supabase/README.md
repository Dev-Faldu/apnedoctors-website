# Supabase — website control room

This project holds the database, auth, storage and functions for the ApneDoctors website
admin dashboard: drafts (`content` / `collections` / `settings`), publish snapshots
(`publishes`), the form inbox (`enquiries`), media, admins and the audit trail. See
`docs/superpowers/specs/2026-09-17-admin-dashboard-design.md` §2 for the data model and RLS
rationale.

The Next.js app is a static export; nothing here is read at build time except through the
`publishes` table (the build reads the latest `status = 'ready'` snapshot) and the
`media` storage bucket.

## Founder runbook

Run these once, from the repo root, to stand up the hosted project:

1. **Create the project** in the Supabase dashboard (https://supabase.com/dashboard) —
   pick a name, a region close to your users, and a strong database password (save it in
   a password manager, not in this repo).

2. **Link this repo to it:**

   ```sh
   npx supabase link --project-ref <ref>
   ```

   `<ref>` is the project ref shown in the dashboard's project settings (also the subdomain
   of its API URL).

3. **Push the schema:**

   ```sh
   npx supabase db push
   ```

   This applies `supabase/migrations/0001_init.sql` — tables, RLS policies, triggers and the
   `media` storage bucket — to the hosted database.

4. **Set secrets** (used by the Edge Functions that build/publish and file enquiries):

   ```sh
   npx supabase secrets set \
     VERCEL_DEPLOY_HOOK_PROD=... \
     VERCEL_DEPLOY_HOOK_PREVIEW=... \
     VERCEL_TOKEN=... \
     VERCEL_PROJECT_ID=... \
     IP_HASH_SALT=$(openssl rand -hex 16) \
     SITE_URL=https://apnedoctors.in
   ```

   `SITE_URL` is where the `enquiry` function redirects form posts (`${SITE_URL}/thanks/`,
   `/thanks/rate/`, `/thanks/invalid/`); it defaults to `https://apnedoctors.in` when unset,
   so only set it explicitly for a different environment (e.g. a preview deployment).

5. **Deploy the Edge Functions:**

   ```sh
   npx supabase functions deploy
   ```

6. **Invite yourself and seed the owner admin.** In the dashboard, go to
   Authentication → Users → Invite user, and invite `er.devfaldu@gmail.com`. Once that
   user exists, run this once in the SQL editor:

   ```sql
   -- run once in the SQL editor after inviting yourself from Authentication > Users
   insert into public.admins (user_id, email, role)
   select id, email, 'owner' from auth.users where email = 'er.devfaldu@gmail.com';
   ```

   After this, `er.devfaldu@gmail.com` can sign in to `/admin` with the `owner` role and
   invite further editors from inside the dashboard (which inserts further rows into
   `public.admins` with `role = 'editor'`).

## Local development

```sh
npx supabase start      # boots the local stack in Docker
npx supabase db reset   # (re)applies supabase/migrations/*.sql from scratch
npx supabase stop       # tears the local stack down
```

`supabase/config.toml` sets `[functions.enquiry] verify_jwt = false` — the `enquiry`
function is the public form endpoint (plain HTML `<form>` posts and anonymous JSON
callers with no `Authorization` header), so the CLI's default JWT check is disabled for
it. Every other function (`publish`, `preview`, `deploy-status`, `invite`) keeps the
default `verify_jwt = true` and additionally calls `requireAdmin()`, which re-verifies the
JWT via Auth and requires an `aal2` (MFA) session.

### Edge Functions: type-check and tests

```sh
npx deno check supabase/functions/*/index.ts
npx deno test --allow-env --allow-net supabase/functions/enquiry/
```

The tsconfig at the repo root excludes `supabase/functions` so `npm run typecheck` (tsc)
never sees the Deno-flavoured imports (`npm:`/`jsr:` specifiers, `Deno.*` globals).

`supabase/config.toml` disables self-serve sign-up (`[auth] enable_signup = false`) —
admins are only ever created by inserting into `public.admins`, never by the public
sign-up flow, matching that gate.

## MFA (TOTP)

The local CLI config (`supabase/config.toml`) enables TOTP enrolment and verification for
local development (`[auth.mfa.totp] enroll_enabled = true`, `verify_enabled = true`).

The hosted project does **not** read `[auth.mfa]` from `config.toml` — `supabase db push`
only pushes schema migrations, and `supabase config push` does not manage MFA settings on
Supabase's hosted platform. Multi-factor authentication for the hosted project must be
turned on by hand in the dashboard: **Authentication → Sign In / Providers → Multi-Factor
Authentication**, enabling the Authenticator App (TOTP) factor. Do this once, after step 1
above, before inviting any admins.

## Data model summary

- `content`, `collections`, `settings` — the editable drafts; `all` policy gated on
  `public.is_admin()`.
- `publishes` — publish snapshots; admins can only `select`, inserts/updates happen through
  the publish Edge Function using the service role key.
- `enquiries` — the form inbox; admins can `select`/`update` (triage), inserts happen
  through the public form-submission Edge Function using the service role key.
- `rate_limits` — service role only, no policies (used by the form Edge Function to throttle
  submissions per IP hash).
- `media` — uploaded assets, backed by the public `media` storage bucket.
- `admins` — `user_id`, `email`, `role` (`owner` | `editor`). Only an `owner` can remove an
  admin (and never themselves).
- `audit` — append-only log written by the `write_audit()` trigger on every mutation to the
  tables above; admins can `select`, nobody can `update`/`delete` (no such policies exist).

## Verification

This migration was verified locally against `npx supabase start` + `npx supabase db reset`
with Docker 29 / Supabase CLI 2.117 (see `.superpowers/sdd/2026-09-17-admin-dashboard/task-11-report.md`
for the full transcript, including the RLS probes run with `psql` against the local stack).
