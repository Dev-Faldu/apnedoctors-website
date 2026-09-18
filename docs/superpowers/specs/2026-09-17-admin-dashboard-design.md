# Admin dashboard — design

**Date:** 2026-09-17 · **Status:** approved in conversation, awaiting spec review

## Goal

A hidden, authenticated control room at `/admin` from which every editable thing on
apnedoctors.in can be changed, previewed and published — copy on all 31 routes, structured
collections (partners, team, stats, nav, footer, careers, legal), section visibility, page
metadata, redirects, media, and an inbox for every form on the site — without changing what
the public site is today: a static export that works with JavaScript disabled.

Non-goals: the ApneDoctors HQ tenant control plane (separate product), email notifications,
a blog. These can be added later on the same foundation.

## Decisions already made

| Decision | Choice | Why |
|---|---|---|
| Scope | The website only | HQ is a separate product on production Supabase |
| Publishing | Publish button, rebuild (~2 min) | Keeps static export, no-JS guarantee, offline support |
| Backend | New, dedicated Supabase project | Isolated from patient data; free tier is enough |
| Second factor | TOTP required | A hidden door needs a second lock |

## 1. Content layer

### 1.1 Defaults live in code

Existing copy stays where it is and becomes the **default** value. Each piece of copy is
addressed by a key through one accessor:

```tsx
import { c, section, collection } from "@/lib/content";

<h1>{c("home.hero.title", "Healthcare, connected.")}</h1>
{section("home.provisioning") && <Provisioning />}
{collection("partners").map(...)}
```

- `c(key, default, opts?)` — a string. `opts.type` is `"text"` (default, single line),
  `"rich"` (line breaks + inline links, markdown subset) or `"url"`.
- `section(key)` — boolean visibility; default `true`.
- `collection(name)` — typed array; schema and defaults in `lib/content/schemas.ts` (zod).
- `meta(route)` — title / description / OG image / noindex for a route.

All accessors are synchronous over a content snapshot loaded **once per build**
(`lib/content/load.ts`). They are used in server components only.

### 1.2 Loading at build time

`load.ts` resolves the snapshot in this order:

1. `CONTENT_SOURCE=draft` and Supabase env present → read `content`, `collections`,
   `settings` tables directly (used by preview builds).
2. Supabase env present → read the latest `ready` row of `publishes` (the last published
   snapshot).
3. No Supabase env → empty snapshot; every accessor returns its default. **Local dev and CI
   build exactly as today.**

A build never fails because of content: a missing key falls back to its default, a value that
fails schema validation is logged and ignored.

### 1.3 Manifest

`scripts/content-manifest.mjs` walks `app/**` and `components/**` with the TypeScript
compiler API, finds every `c(...)`, `section(...)`, `collection(...)` and `meta(...)` call, and
writes `lib/content/manifest.json`:

```json
{ "fields": [{ "key": "home.hero.title", "default": "Healthcare, connected.", "type": "text",
               "route": "/", "file": "components/home/Hero.tsx", "line": 41 }],
  "sections": [...], "collections": [...], "routes": [...] }
```

Keys are `<route-id>.<section>.<field>`; shared components (Nav, Footer, Closing) use
`global.*`. Route grouping comes from the manifest, not from the key. The manifest is the
dashboard's source of truth for "what exists"; nobody maintains a list by hand.
`npm run check` fails if the manifest is stale.

### 1.4 Key naming rules

- Lowercase, dot-separated, stable once published (renaming a key orphans its value).
- A duplicate key with a different default is a build error.
- Section keys mirror the component tree of the page they belong to.

## 2. Data model (Supabase / Postgres)

| Table | Purpose |
|---|---|
| `admins` | `user_id` (FK auth.users), `email`, `role` (`owner` \| `editor`), `invited_by`, timestamps. Membership here is what makes a signed-in user an admin. |
| `content` | `key` PK, `value` jsonb, `updated_at`, `updated_by`. **Drafts.** |
| `collections` | `name` PK, `items` jsonb (ordered array, each item has `id`), `updated_at`, `updated_by`. Drafts. |
| `settings` | `key` PK, `value` jsonb — site-wide: announcement bar, redirects, global metadata, robots rules. Drafts. |
| `publishes` | `id`, `snapshot` jsonb (content + collections + settings frozen at publish time), `note`, `status` (`building` \| `ready` \| `error`), `deployment_id`, `created_by`, `created_at`. The build reads the newest `ready` row. |
| `enquiries` | `id`, `source` (`contact` \| `hospital-onboarding` \| `doctor-join` \| `careers`), `fields` jsonb, `status` (`new` \| `replied` \| `archived`), `notes`, `ip_hash`, `user_agent`, `created_at`. |
| `rate_limits` | `ip_hash`, `window_start`, `count` — for the public enquiry function. |
| `media` | `id`, `path` (Storage object), `url`, `alt`, `width`, `height`, `bytes`, `created_by`. |
| `audit` | `id`, `actor`, `table`, `row_key`, `before` jsonb, `after` jsonb, `at`. Written by triggers on every table above except `rate_limits`. |

Storage bucket `media`: public read, admin write.

### RLS

- Function `is_admin()` = `exists (select 1 from admins where user_id = auth.uid())`.
- `content`, `collections`, `settings`, `media`, `publishes`, `audit`: select/insert/update
  for `is_admin()`; delete for `is_admin()` except `audit` and `publishes` (append-only).
- `admins`: select for `is_admin()`; insert/delete for owners only (via Edge Function).
- `enquiries`: **no anon policy at all** — inserts happen only through the `enquiry` Edge
  Function with the service role; admins can select/update.
- Builds read with the service role key (Vercel build env only; never in the browser — with
  static export, server-component code is not shipped to the client).

## 3. Edge Functions (Deno)

| Function | Auth | Does |
|---|---|---|
| `enquiry` | public | Accepts `application/x-www-form-urlencoded` (plain HTML form) or JSON. Honeypot field `website` must be empty. Rate limit 5/hour per hashed IP. Inserts into `enquiries`. Form POST → `303` redirect to `/thanks/?from=<source>`; JSON → `{ ok: true }`. |
| `publish` | admin JWT | Freezes drafts into a `publishes` row (`building`), calls the Vercel deploy hook (secret), stores the returned job id. Also handles **revert**: given an earlier publish id, copies its snapshot into a new row and deploys. |
| `preview` | admin JWT | Calls the *preview* deploy hook (branch `preview`, Vercel Preview env has `CONTENT_SOURCE=draft`). Returns the preview URL once the deployment is ready. |
| `deploy-status` | admin JWT | Reads the latest deployments from the Vercel API with `VERCEL_TOKEN` (secret) and updates `publishes.status`. |
| `invite` | owner JWT | `auth.admin.inviteUserByEmail`, inserts into `admins` as `editor`. |

Secrets held in Supabase: `VERCEL_DEPLOY_HOOK_PROD`, `VERCEL_DEPLOY_HOOK_PREVIEW`,
`VERCEL_TOKEN`, `VERCEL_PROJECT_ID`, `IP_HASH_SALT`.

## 4. Public site changes

- `output: "export"` stays. Pages become `async` where they read content; still fully
  prerendered.
- Every string on all 31 routes, Nav, Footer, Closing, and the home sections is wrapped with
  the accessor. Structured data in `lib/site.ts` becomes collection defaults.
- Every page has `section()` gates around each of its sections.
- Forms: `InquiryForm` posts to `<SUPABASE_URL>/functions/v1/enquiry` with a real `action`
  and `method="post"` (works without JS); with JS it submits via `fetch` and shows the
  confirmation inline. `mailto:` behaviour removed. New `/thanks/` page.
- `vercel.json`: CSP `connect-src`, `form-action`, `img-src` extended to the Supabase host
  only; `redirects` generated at build from `settings.redirects` by
  `scripts/vercel-config.mjs` (committed defaults stay as fallback).
- `sitemap.ts` excludes `/admin/*` and `/thanks/`. `robots.ts` does **not** list `/admin`
  (a public disallow line would advertise the path); the admin layout carries
  `<meta name="robots" content="noindex,nofollow">` and the `X-Robots-Tag` header via
  `vercel.json`.

## 5. Admin application

Client-side app under `app/admin/**`, exported as static routes (`/admin/`,
`/admin/pages/[route]/` via `generateStaticParams` from the manifest, `/admin/collections/[name]/`,
`/admin/inbox/`, `/admin/media/`, `/admin/seo/`, `/admin/publish/`, `/admin/settings/`).
JavaScript is required here; that is acceptable for an internal tool.

### 5.1 Auth

- Supabase Auth, email + password. Signups disabled in the project settings.
- After password: if the user has no TOTP factor enrolled, they are forced through enrolment
  (QR code + verify). Otherwise a TOTP challenge. The app requires `aal2` for every module.
- Session in Supabase's browser storage; sign-out everywhere on password change.
- Anyone not in `admins` sees "no access" even with a valid session.

### 5.2 Modules

- **Overview** — pending drafts (count of keys whose draft ≠ last published), new enquiries,
  last publish (time, who, status), live-site health (`HEAD` to `/` and `/sitemap.xml`).
- **Pages** — tree of all routes from the manifest. Per page: metadata form; each section as a
  card with a visibility switch and its fields; each field shows *default* vs *changed*, has
  a reset, and rich fields get a small markdown-subset editor. Autosave on blur with an
  unsaved-changes guard. Link to preview.
- **Collections** — generic editor driven by the zod schema: add, remove, drag to reorder,
  per-item form; image fields open the media picker. Legal documents are `rich` documents.
- **Inbox** — list with source/status filters; detail view with all fields, notes, status
  transitions, `mailto:` reply prefilled with the enquirer's address, CSV export.
- **Media** — grid, upload (drag & drop, size and type limits, alt text), copy URL, delete
  (blocked if referenced by any draft or the last publish).
- **SEO & redirects** — global title template, default description, OG image, redirects table
  (source, destination, permanent) validated for loops.
- **Publish** — diff view of drafts vs last published (per key: before/after); **Preview**
  button (preview deployment, shows URL when ready); **Publish** button with an optional note;
  progress from `deploy-status`; history list with **Revert** on any earlier publish.
- **Settings** — admins list (owner can invite/remove), change password, manage TOTP,
  announcement bar, audit log (filter by actor/table/date).

### 5.3 Look

Same design system as the site: Onest + IBM Plex Mono, ink/slate/vital tokens, mono eyebrows,
dark shell in the manner of the ApneDoctors HQ surface. No admin template.

## 6. Environment

| Variable | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Vercel (all envs), `.env.local` | Admin app + forms |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | same | Admin app |
| `SUPABASE_SERVICE_ROLE_KEY` | Vercel build env only | Build-time content read |
| `CONTENT_SOURCE` | Vercel Preview env = `draft` | Preview builds read drafts |

No env → the site builds from defaults and `/admin` shows a "not configured" screen.

## 7. Error handling

- Build: content failures never fail the build (fallback to default, warning in build log).
- Enquiry function: malformed input → 400 with a plain message; rate-limited → 429; on form
  POST both redirect to `/thanks/?error=<code>` so the no-JS path still lands somewhere.
- Publish: if the deploy hook call fails, the `publishes` row is marked `error` and the drafts
  are untouched; the dashboard shows the error and offers retry.
- Admin API errors surface inline next to the control that caused them; never silent.

## 8. Testing

- Unit (Vitest): accessor fallback order, schema validation, manifest generator on fixture
  files, redirect loop validation, key-duplication error.
- Database: SQL tests for RLS (`anon` cannot read anything; `editor` cannot invite;
  `publishes`/`audit` are append-only).
- Edge Functions: Deno tests for `enquiry` (form vs JSON, honeypot, rate limit, redirect).
- E2E (Playwright, local): sign in with TOTP → edit a field → preview shows it → publish (deploy
  hook mocked) → static build contains the new value; no-JS form submission lands on `/thanks/`.
- `npm run check` grows: manifest freshness, no `mailto:` left in forms, admin routes absent
  from sitemap.

## 9. Order of work

1. Content layer (`lib/content`), manifest generator, tests.
2. Wrap all copy: home sections, Nav/Footer/Closing, all sub-pages, collections from `lib/site.ts`.
3. Supabase: migration SQL (tables, RLS, triggers, bucket), Edge Functions, seed script.
4. Admin shell: auth, MFA, layout, routing, "not configured" screen.
5. Modules: Pages → Collections → Media → Inbox → Publish → SEO → Settings → Overview.
6. Forms rewired, `/thanks/`, CSP, sitemap/robots, `vercel.json` generation.
7. E2E, `npm run check` extensions, deploy, verify edit → publish → live on apnedoctors.in.

## 10. Needed from the founder (after spec review)

1. Supabase project URL, anon key, service-role key.
2. Two Vercel deploy hooks (production branch `main`; preview branch `preview`).
3. A Vercel API token scoped to the project, for deployment status.
4. The admin email for the first `owner` account.
