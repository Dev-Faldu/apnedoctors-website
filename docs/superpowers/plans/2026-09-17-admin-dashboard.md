# Admin Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A hidden `/admin` control room from which every string, section, collection, page metadata, redirect, image and form enquiry on apnedoctors.in is edited, previewed and published — while the public site stays a static export that works without JavaScript.

**Architecture:** Copy stays in code as defaults and is addressed by keys through `c()/section()/collection()/meta()` accessors that read a snapshot fetched into `.content/snapshot.json` before `next build`. A build-time manifest generator enumerates every key. Supabase (dedicated project) holds drafts, publishes, enquiries, media, admins and audit; five Edge Functions handle public form intake, publish/preview (Vercel deploy hooks), deploy status and invites. The admin is a client-side hash-routed app exported at `/admin/`.

**Tech Stack:** Next.js 16.3 (App Router, `output: "export"`), React 19, Tailwind 4, TypeScript 5.7, zod, @supabase/supabase-js, Supabase Edge Functions (Deno), Vitest, Playwright, TypeScript compiler API for the manifest.

**Spec:** `docs/superpowers/specs/2026-09-17-admin-dashboard-design.md`

## Global Constraints

- `output: "export"` and `trailingSlash: true` stay; no route handlers that read a request; no middleware.
- Every public page must render fully with JavaScript disabled. Forms use a real `action`/`method`.
- No Supabase env → the site builds from defaults, identical to today; `/admin` shows "not configured".
- `SUPABASE_SERVICE_ROLE_KEY` is read only by `scripts/fetch-content.mjs` (build) and Edge Functions. Never imported by any file under `app/` or `components/`.
- Files under `lib/content/` that read the snapshot start with `import "server-only"`; `lib/content/schemas.ts` and `lib/content/manifest.json` are the only content modules a client component may import.
- Content keys: lowercase, dot-separated, `<route-id>.<section>.<field>`; shared components use `global.*`. A duplicate key with a different default fails `scripts/content-manifest.mjs`.
- Copy rules from the site still apply to defaults and to the admin UI: no certifications not held, AI prepares context and never diagnoses, demo data labelled.
- Design system only: Onest + IBM Plex Mono, tokens in `app/globals.css`, `.label`/`.label-sm` mono eyebrows, `--color-vital` the only accent, `--color-live` for live state.
- `/admin` is never linked, never in the sitemap, never in `robots.txt`; the admin layout sets `robots: noindex, nofollow`.
- Commit after every task with the attribution line `Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>`.
- Encoding: write files as UTF-8 without BOM (a PowerShell `Set-Content` round trip once mangled every em-dash; `scripts/check-links.mjs` guards this).

---

## File structure

| Path | Responsibility |
|---|---|
| `lib/content/types.ts` | `Snapshot`, `FieldType`, `Manifest` types |
| `lib/content/schemas.ts` | zod schemas + defaults for every collection and for settings (client-safe) |
| `lib/content/load.ts` | server-only: read `.content/snapshot.json` once, validate, expose `snapshot` |
| `lib/content/index.ts` | server-only: `c`, `section`, `collection`, `meta` |
| `lib/content/manifest.json` | generated: every key on the site with route, file, line, default, type |
| `scripts/fetch-content.mjs` | build step: Supabase → `.content/snapshot.json` (or empty) |
| `scripts/content-manifest.mjs` | TS AST scan → `lib/content/manifest.json`; `--check` mode |
| `scripts/vercel-config.mjs` | merges `settings.redirects` from the snapshot into `vercel.json` |
| `supabase/config.toml`, `supabase/migrations/0001_init.sql` | schema, RLS, triggers, bucket |
| `supabase/functions/_shared/*.ts` | CORS, auth guard, Supabase clients |
| `supabase/functions/{enquiry,publish,preview,deploy-status,invite}/index.ts` | Edge Functions |
| `lib/supabase/browser.ts` | browser client factory + `isConfigured()` |
| `lib/admin/api.ts` | all admin reads/writes against Supabase (one file, one function per operation) |
| `lib/admin/diff.ts` | draft vs published diff (pure) |
| `lib/admin/router.ts` | hash router: parse/build `#/pages/home` |
| `app/admin/layout.tsx` | `noindex` metadata, no Nav/Footer |
| `app/admin/page.tsx` | mounts `<AdminApp />` |
| `components/admin/AdminApp.tsx` | session gate → MFA gate → shell + routes |
| `components/admin/auth/{SignIn,MfaEnrol,MfaChallenge}.tsx` | auth screens |
| `components/admin/Shell.tsx` | dark sidebar + topbar |
| `components/admin/ui.tsx` | `Field`, `Button`, `Switch`, `Badge`, `Card`, `Toast` primitives |
| `components/admin/modules/{Overview,Pages,PageEditor,Collections,CollectionEditor,Inbox,Media,Seo,Publish,Settings}.tsx` | modules |
| `components/page/InquiryForm.tsx` | rewired to POST to the `enquiry` function |
| `app/thanks/page.tsx` | landing after a form POST |
| `tests/*.test.ts` | Vitest unit tests |
| `e2e/admin.spec.ts` | Playwright |

---

## Phase 1 — Content layer

### Task 1: Tooling — Vitest, zod, supabase-js, scripts

**Files:**
- Modify: `package.json`
- Create: `vitest.config.ts`
- Modify: `.gitignore`

**Interfaces:**
- Produces: `npm test`, `npm run content:manifest`, `npm run content:fetch`; build runs fetch → manifest check → `next build`.

- [ ] **Step 1: Install dependencies**

```bash
npm i zod@^3.24.0 @supabase/supabase-js@^2.49.0
npm i -D vitest@^3.1.0 @playwright/test@^1.52.0
```

- [ ] **Step 2: Add scripts to `package.json`** (replace the `scripts` block)

```json
"scripts": {
  "dev": "next dev -p 4310",
  "prebuild": "node scripts/fetch-content.mjs && node scripts/content-manifest.mjs --check",
  "build": "next build && node scripts/vercel-config.mjs",
  "start": "next start -p 4310",
  "lint": "next lint",
  "typecheck": "tsc --noEmit",
  "test": "vitest run",
  "content:manifest": "node scripts/content-manifest.mjs",
  "content:fetch": "node scripts/fetch-content.mjs",
  "check": "npm run typecheck && npm test && npm run build && node scripts/check-links.mjs out",
  "preview": "node scripts/serve-static.mjs out 4399",
  "package": "node scripts/package.mjs"
}
```

- [ ] **Step 3: Create `vitest.config.ts`**

```ts
import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  test: { include: ["tests/**/*.test.ts"], environment: "node" },
  resolve: {
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
});
```

- [ ] **Step 4: Ignore the fetched snapshot** — append to `.gitignore`:

```
# fetched at build time from Supabase
/.content
```

- [ ] **Step 5: Verify** — `npx vitest run` prints "No test files found" and exits 0 (or 1 with that message; either is fine at this point). `npm run typecheck` passes.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json vitest.config.ts .gitignore
git commit -m "Add vitest, zod and supabase-js; wire content scripts into build" -m "Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 2: Snapshot types, loader and accessors

**Files:**
- Create: `lib/content/types.ts`, `lib/content/load.ts`, `lib/content/index.ts`
- Test: `tests/content.test.ts`

**Interfaces:**
- Produces:
  - `type Snapshot = { content: Record<string, unknown>; collections: Record<string, unknown[]>; settings: Record<string, unknown> }`
  - `c(key: string, fallback: string, opts?: { type?: FieldType }): string`
  - `section(key: string): boolean`
  - `collection<T>(name: string, schema: ZodType<T[]>, fallback: T[]): T[]`
  - `meta(route: string, fallback: RouteMeta): RouteMeta` where `RouteMeta = { title: string; description: string; ogImage?: string; noindex?: boolean }`
  - `readSnapshot(file?: string): Snapshot` (exported for tests; `snapshot` is the module singleton)

- [ ] **Step 1: Write the failing tests**

```ts
// tests/content.test.ts
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { z } from "zod";
import { readSnapshot, makeAccessors } from "@/lib/content/core";

let dir: string;
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), "snap-")); });
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe("readSnapshot", () => {
  it("returns an empty snapshot when the file is missing", () => {
    expect(readSnapshot(join(dir, "nope.json"))).toEqual({ content: {}, collections: {}, settings: {} });
  });
  it("returns an empty snapshot when the file is malformed", () => {
    const f = join(dir, "bad.json"); writeFileSync(f, "{not json");
    expect(readSnapshot(f)).toEqual({ content: {}, collections: {}, settings: {} });
  });
  it("reads a valid snapshot", () => {
    const f = join(dir, "ok.json");
    writeFileSync(f, JSON.stringify({ content: { "a.b": "x" }, collections: {}, settings: {} }));
    expect(readSnapshot(f).content["a.b"]).toBe("x");
  });
});

describe("accessors", () => {
  const snap = {
    content: { "home.hero.title": "Changed", "home.hero.on": false, "x.num": 4 },
    collections: { partners: [{ name: "A", logo: "/a.png" }], broken: [{ name: 1 }] },
    settings: { "meta./": { title: "T", description: "D" } },
  };
  const { c, section, collection, meta } = makeAccessors(snap);
  const Partner = z.array(z.object({ name: z.string(), logo: z.string() }));

  it("c returns the override when it is a string", () => expect(c("home.hero.title", "Default")).toBe("Changed"));
  it("c returns the default when the key is absent", () => expect(c("home.hero.lead", "Default")).toBe("Default"));
  it("c returns the default when the value is not a string", () => expect(c("x.num", "Default")).toBe("Default"));
  it("section defaults to true and honours false", () => {
    expect(section("home.hero")).toBe(true);
    expect(section("home.hero.on")).toBe(false);
  });
  it("collection returns the override when it validates", () => expect(collection("partners", Partner, [])).toEqual([{ name: "A", logo: "/a.png" }]));
  it("collection returns the default when validation fails", () => expect(collection("broken", Partner, [{ name: "D", logo: "/d.png" }])).toEqual([{ name: "D", logo: "/d.png" }]));
  it("meta merges the override over the default", () => {
    expect(meta("/", { title: "t0", description: "d0" })).toEqual({ title: "T", description: "D" });
    expect(meta("/x", { title: "t0", description: "d0" })).toEqual({ title: "t0", description: "d0" });
  });
});
```

- [ ] **Step 2: Run to verify it fails** — `npx vitest run tests/content.test.ts` → FAIL, cannot resolve `@/lib/content/core`.

- [ ] **Step 3: Implement `lib/content/types.ts`**

```ts
export type FieldType = "text" | "rich" | "url";

export type Snapshot = {
  content: Record<string, unknown>;
  collections: Record<string, unknown[]>;
  settings: Record<string, unknown>;
};

export type RouteMeta = {
  title: string;
  description: string;
  ogImage?: string;
  noindex?: boolean;
};

export type ManifestField = {
  key: string;
  default: string;
  type: FieldType;
  route: string;
  file: string;
  line: number;
};
export type ManifestSection = { key: string; route: string; file: string; line: number };
export type ManifestCollection = { name: string; route: string; file: string; line: number };
export type ManifestRoute = { route: string; file: string; title: string; description: string };
export type Manifest = {
  generatedAt: string;
  fields: ManifestField[];
  sections: ManifestSection[];
  collections: ManifestCollection[];
  routes: ManifestRoute[];
};

export const EMPTY_SNAPSHOT: Snapshot = { content: {}, collections: {}, settings: {} };
```

- [ ] **Step 4: Implement `lib/content/core.ts`** (pure; no `server-only`, so it is testable)

```ts
import { readFileSync } from "node:fs";
import type { ZodType } from "zod";
import { EMPTY_SNAPSHOT, type FieldType, type RouteMeta, type Snapshot } from "./types";

/* Reads the snapshot fetched by scripts/fetch-content.mjs. Any failure means
   "no overrides": the site must always build from its defaults. */
export function readSnapshot(file: string): Snapshot {
  try {
    const raw = JSON.parse(readFileSync(file, "utf8"));
    return {
      content: isRecord(raw?.content) ? raw.content : {},
      collections: isRecord(raw?.collections) ? (raw.collections as Snapshot["collections"]) : {},
      settings: isRecord(raw?.settings) ? raw.settings : {},
    };
  } catch {
    return { ...EMPTY_SNAPSHOT, content: {}, collections: {}, settings: {} };
  }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function makeAccessors(snap: Snapshot) {
  function c(key: string, fallback: string, _opts?: { type?: FieldType }): string {
    const v = snap.content[key];
    return typeof v === "string" ? v : fallback;
  }
  function section(key: string): boolean {
    const v = snap.content[key];
    return typeof v === "boolean" ? v : true;
  }
  function collection<T>(name: string, schema: ZodType<T[]>, fallback: T[]): T[] {
    const v = snap.collections[name];
    if (v === undefined) return fallback;
    const parsed = schema.safeParse(v);
    if (!parsed.success) {
      console.warn(`[content] collection "${name}" failed validation; using defaults`);
      return fallback;
    }
    return parsed.data;
  }
  function meta(route: string, fallback: RouteMeta): RouteMeta {
    const v = snap.settings[`meta.${route}`];
    if (!isRecord(v)) return fallback;
    return {
      title: typeof v.title === "string" ? v.title : fallback.title,
      description: typeof v.description === "string" ? v.description : fallback.description,
      ogImage: typeof v.ogImage === "string" ? v.ogImage : fallback.ogImage,
      noindex: typeof v.noindex === "boolean" ? v.noindex : fallback.noindex,
    };
  }
  return { c, section, collection, meta };
}
```

- [ ] **Step 5: Implement `lib/content/load.ts` and `lib/content/index.ts`**

```ts
// lib/content/load.ts
import "server-only";
import { join } from "node:path";
import { readSnapshot } from "./core";

export const SNAPSHOT_FILE = join(process.cwd(), ".content", "snapshot.json");
export const snapshot = readSnapshot(SNAPSHOT_FILE);
```

```ts
// lib/content/index.ts
import "server-only";
import { makeAccessors } from "./core";
import { snapshot } from "./load";

export type { FieldType, RouteMeta, Snapshot } from "./types";
export const { c, section, collection, meta } = makeAccessors(snapshot);
```

Install the marker package: `npm i server-only@^0.0.1`.

- [ ] **Step 6: Run tests** — `npx vitest run tests/content.test.ts` → all PASS. `npm run typecheck` passes.

- [ ] **Step 7: Commit**

```bash
git add lib/content tests/content.test.ts package.json package-lock.json
git commit -m "Add content snapshot loader and accessors" -m "Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 3: Collection and settings schemas with defaults

**Files:**
- Create: `lib/content/schemas.ts`
- Modify: `lib/site.ts` (becomes a thin re-export of defaults)
- Test: `tests/schemas.test.ts`

**Interfaces:**
- Produces (all exported from `lib/content/schemas.ts`):
  - `Partner`, `Person`, `ProofStat`, `CareStep`, `NavGroup`, `FooterColumn`, `AccessRoute`, `CareerRole`, `LegalDoc` zod object schemas and inferred types
  - `COLLECTIONS: Record<CollectionName, { schema: ZodArray; defaults: unknown[]; label: string; itemLabel: (item) => string }>` with `CollectionName = "partners" | "team" | "proof" | "careSequence" | "nav" | "footerColumns" | "accessRoutes" | "careers" | "legal"`
  - `SettingsSchema` (zod) with keys `announcement`, `redirects`, `seo`
  - `RedirectSchema = { source: string; destination: string; permanent: boolean }`

- [ ] **Step 1: Write the failing test**

```ts
// tests/schemas.test.ts
import { describe, it, expect } from "vitest";
import { COLLECTIONS, SettingsSchema, validateRedirects } from "@/lib/content/schemas";

describe("collection defaults", () => {
  for (const [name, def] of Object.entries(COLLECTIONS)) {
    it(`${name}: defaults validate against their own schema`, () => {
      expect(def.schema.safeParse(def.defaults).success).toBe(true);
    });
    it(`${name}: every default item has a unique id`, () => {
      const ids = (def.defaults as { id: string }[]).map((i) => i.id);
      expect(new Set(ids).size).toBe(ids.length);
    });
  }
});

describe("settings", () => {
  it("accepts an empty object", () => expect(SettingsSchema.safeParse({}).success).toBe(true));
  it("rejects a redirect loop", () => {
    expect(validateRedirects([
      { source: "/a", destination: "/b/", permanent: true },
      { source: "/b", destination: "/a/", permanent: true },
    ])).toEqual(["/a -> /b/ -> /a/ loops"]);
  });
  it("rejects a redirect whose source does not start with /", () => {
    expect(validateRedirects([{ source: "a", destination: "/b/", permanent: true }])).toEqual(['source "a" must start with /']);
  });
});
```

- [ ] **Step 2: Run to verify it fails** — `npx vitest run tests/schemas.test.ts` → FAIL, module not found.

- [ ] **Step 3: Implement `lib/content/schemas.ts`**

Move the arrays currently in `lib/site.ts` (`nav`, `careSequence`, `accessRoutes`, `footerColumns`) here as defaults, adding an `id` to every item (`id: "platform"`, `id: "os"` …). Add defaults for the collections currently hard-coded in components: `partners` from `components/home/Partners.tsx`, `team` from `app/company/team/page.tsx`, `proof` from `components/home/Proof.tsx`, `careers` from `app/company/careers/page.tsx`, `legal` from `app/legal/privacy/page.tsx` and `app/legal/terms/page.tsx` (body as markdown text).

```ts
import { z } from "zod";

const id = z.string().min(1);

export const Partner = z.object({
  id, name: z.string().min(1), logo: z.string().min(1),
  /* optical sizing: fraction of the row height the mark occupies, and its aspect */
  fracH: z.number().min(0.2).max(1), aspect: z.number().positive(),
});
export const Person = z.object({
  id, name: z.string().min(1), role: z.string().min(1), monogram: z.string().min(1).max(3),
  portrait: z.string().optional(), focus: z.array(z.string()),
});
export const ProofStat = z.object({ id, value: z.string().min(1), label: z.string().min(1), detail: z.string() });
export const CareStep = z.object({ id, node: z.string().min(1), actor: z.string().min(1) });
export const NavLink = z.object({ id, label: z.string(), href: z.string(), desc: z.string().optional(), code: z.string().optional() });
export const NavGroup = z.object({
  id, label: z.string(), href: z.string(), intro: z.string().optional(),
  columns: z.array(z.object({ title: z.string(), links: z.array(NavLink) })),
});
export const FooterColumn = z.object({ id, title: z.string(), links: z.array(z.object({ label: z.string(), href: z.string() })) });
export const AccessRoute = z.object({ id, code: z.string(), name: z.string(), who: z.string(), href: z.string(), line: z.string() });
export const CareerRole = z.object({ id, title: z.string(), area: z.string(), location: z.string(), type: z.string(), summary: z.string(), open: z.boolean() });
export const LegalDoc = z.object({ id, slug: z.enum(["privacy", "terms"]), title: z.string(), updated: z.string(), body: z.string() });

export type Partner = z.infer<typeof Partner>;
export type Person = z.infer<typeof Person>;
export type ProofStat = z.infer<typeof ProofStat>;
export type CareStep = z.infer<typeof CareStep>;
export type NavGroup = z.infer<typeof NavGroup>;
export type NavLink = z.infer<typeof NavLink>;
export type FooterColumn = z.infer<typeof FooterColumn>;
export type AccessRoute = z.infer<typeof AccessRoute>;
export type CareerRole = z.infer<typeof CareerRole>;
export type LegalDoc = z.infer<typeof LegalDoc>;

export const partnersDefault: Partner[] = [
  { id: "elystra", name: "Elystra AI", logo: "/partners/elystra.png", fracH: 0.368, aspect: 3.51 },
  { id: "sutra-gala", name: "Sutra Gala", logo: "/partners/sutra-gala.png", fracH: 0.93, aspect: 1.0 },
  { id: "learn-fluent", name: "Learn Fluent", logo: "/partners/learn-fluent.png", fracH: 0.371, aspect: 3.52 },
  { id: "speedwell", name: "Speedwell Hospital", logo: "/partners/speedwell.png", fracH: 0.645, aspect: 1.54 },
];
/* …teamDefault, proofDefault, careSequenceDefault, navDefault, footerColumnsDefault,
   accessRoutesDefault, careersDefault, legalDefault: copied verbatim from the files
   named above, each item given a stable id. Copy the values exactly — this is the
   approved copy; do not edit wording while moving it. */

export type CollectionName = "partners" | "team" | "proof" | "careSequence" | "nav" | "footerColumns" | "accessRoutes" | "careers" | "legal";

export const COLLECTIONS = {
  partners: { label: "Partners", schema: z.array(Partner), defaults: partnersDefault, itemLabel: (i: Partner) => i.name },
  team: { label: "Team", schema: z.array(Person), defaults: teamDefault, itemLabel: (i: Person) => i.name },
  proof: { label: "Proof stats", schema: z.array(ProofStat), defaults: proofDefault, itemLabel: (i: ProofStat) => i.value },
  careSequence: { label: "Care sequence", schema: z.array(CareStep), defaults: careSequenceDefault, itemLabel: (i: CareStep) => i.node },
  nav: { label: "Navigation", schema: z.array(NavGroup), defaults: navDefault, itemLabel: (i: NavGroup) => i.label },
  footerColumns: { label: "Footer columns", schema: z.array(FooterColumn), defaults: footerColumnsDefault, itemLabel: (i: FooterColumn) => i.title },
  accessRoutes: { label: "Access routes", schema: z.array(AccessRoute), defaults: accessRoutesDefault, itemLabel: (i: AccessRoute) => i.name },
  careers: { label: "Careers", schema: z.array(CareerRole), defaults: careersDefault, itemLabel: (i: CareerRole) => i.title },
  legal: { label: "Legal documents", schema: z.array(LegalDoc), defaults: legalDefault, itemLabel: (i: LegalDoc) => i.title },
} as const;

export const RedirectSchema = z.object({ source: z.string(), destination: z.string(), permanent: z.boolean() });
export type Redirect = z.infer<typeof RedirectSchema>;

export const SettingsSchema = z.object({
  announcement: z.object({ on: z.boolean(), text: z.string(), href: z.string().optional() }).optional(),
  redirects: z.array(RedirectSchema).optional(),
  seo: z.object({ titleTemplate: z.string(), defaultDescription: z.string(), ogImage: z.string() }).optional(),
});

/* Returns human-readable problems; an empty array means the list is valid. */
export function validateRedirects(list: Redirect[]): string[] {
  const problems: string[] = [];
  const bySource = new Map(list.map((r) => [r.source.replace(/\/$/, ""), r]));
  for (const r of list) {
    if (!r.source.startsWith("/")) { problems.push(`source "${r.source}" must start with /`); continue; }
    const seen = [r.source];
    let next = bySource.get(r.destination.replace(/\/$/, ""));
    while (next) {
      seen.push(next.destination);
      if (next.destination.replace(/\/$/, "") === r.source.replace(/\/$/, "")) { problems.push(`${seen.join(" -> ")} loops`); break; }
      if (seen.length > 10) { problems.push(`${r.source} chains more than 10 redirects`); break; }
      next = bySource.get(next.destination.replace(/\/$/, ""));
    }
  }
  return problems;
}
```

- [ ] **Step 4: Reduce `lib/site.ts` to re-exports** so nothing else breaks yet:

```ts
export type { NavGroup, NavLink } from "@/lib/content/schemas";
export { navDefault as nav, careSequenceDefault as careSequence, accessRoutesDefault as accessRoutes, footerColumnsDefault as footerColumns } from "@/lib/content/schemas";
```

Fix any type mismatches this produces in `components/Nav.tsx`, `components/Footer.tsx`, `app/access/page.tsx`, `app/platform/page.tsx` (the added `id` field is additive; nothing should break).

- [ ] **Step 5: Run** — `npx vitest run` → PASS; `npm run typecheck` → PASS; `npm run build` → succeeds (prebuild scripts do not exist yet — temporarily run `npx next build` directly for this task).

- [ ] **Step 6: Commit**

```bash
git add lib/content/schemas.ts lib/site.ts tests/schemas.test.ts
git commit -m "Move structured site data into typed collection defaults" -m "Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 4: Fetch script and manifest generator

**Files:**
- Create: `scripts/fetch-content.mjs`, `scripts/content-manifest.mjs`
- Test: `tests/manifest.test.ts`, fixtures in `tests/fixtures/manifest/`

**Interfaces:**
- Produces: `lib/content/manifest.json` (shape `Manifest` from Task 2); `scanFiles(files: string[], root: string): Manifest` exported from `scripts/content-manifest.mjs` for tests; `.content/snapshot.json` written by the fetch script.

- [ ] **Step 1: Write the failing test**

```ts
// tests/manifest.test.ts
import { describe, it, expect } from "vitest";
import { join } from "node:path";
import { scanFiles } from "../scripts/content-manifest.mjs";

const root = join(process.cwd(), "tests", "fixtures", "manifest");

describe("manifest scanner", () => {
  it("finds c(), section(), collection() and meta() calls with route and line", () => {
    const m = scanFiles([join(root, "app", "demo", "page.tsx"), join(root, "components", "Thing.tsx")], root);
    expect(m.fields).toContainEqual({ key: "demo.hero.title", default: "Hello", type: "text", route: "/demo", file: "app/demo/page.tsx", line: 6 });
    expect(m.fields).toContainEqual({ key: "global.thing.lead", default: "Lead copy", type: "rich", route: "global", file: "components/Thing.tsx", line: 4 });
    expect(m.sections).toContainEqual({ key: "demo.hero", route: "/demo", file: "app/demo/page.tsx", line: 8 });
    expect(m.collections).toContainEqual({ name: "partners", route: "global", file: "components/Thing.tsx", line: 5 });
    expect(m.routes).toContainEqual({ route: "/demo", file: "app/demo/page.tsx", title: "Demo", description: "Demo page" });
  });
  it("throws on a duplicate key with a different default", () => {
    expect(() => scanFiles([join(root, "app", "dup", "page.tsx")], root)).toThrow(/duplicate key "dup.a" with different defaults/);
  });
});
```

Fixtures:

```tsx
// tests/fixtures/manifest/app/demo/page.tsx
import { c, section, meta } from "@/lib/content";
export const metadata = meta("/demo", { title: "Demo", description: "Demo page" });
export default function Page() {
  return (
    <>
      <h1>{c("demo.hero.title", "Hello")}</h1>
      {c("demo.hero.lead", "Lead")}
      {section("demo.hero") && <p>x</p>}
    </>
  );
}
```
```tsx
// tests/fixtures/manifest/components/Thing.tsx
import { c, collection } from "@/lib/content";
import { COLLECTIONS } from "@/lib/content/schemas";
export function Thing() {
  const lead = c("global.thing.lead", "Lead copy", { type: "rich" });
  const partners = collection("partners", COLLECTIONS.partners.schema, COLLECTIONS.partners.defaults);
  return <p>{lead}{partners.length}</p>;
}
```
```tsx
// tests/fixtures/manifest/app/dup/page.tsx
import { c } from "@/lib/content";
export default function Page() { return <>{c("dup.a", "one")}{c("dup.a", "two")}</>; }
```

- [ ] **Step 2: Run to verify it fails** — `npx vitest run tests/manifest.test.ts` → FAIL, cannot find module.

- [ ] **Step 3: Implement `scripts/content-manifest.mjs`**

```js
#!/usr/bin/env node
/* Enumerates every content key on the site by reading the source with the
   TypeScript compiler, so the admin never depends on a hand-maintained list.

   Usage: node scripts/content-manifest.mjs           (writes lib/content/manifest.json)
          node scripts/content-manifest.mjs --check   (fails if the file is stale) */
import ts from "typescript";
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(import.meta.url), "..", "..");
const OUT = join(ROOT, "lib", "content", "manifest.json");
const ACCESSORS = new Set(["c", "section", "collection", "meta"]);

export function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) { if (e !== "admin") walk(p, out); }
    else if (/\.tsx?$/.test(e)) out.push(p);
  }
  return out;
}

/* app/platform/os/page.tsx -> /platform/os ; app/page.tsx -> / ; components/* -> global */
function routeOf(rel) {
  const m = rel.match(/^app\/(.*?)\/?page\.tsx$/);
  if (!m) return "global";
  return "/" + m[1];
}

function lit(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  return undefined;
}

export function scanFiles(files, root) {
  const fields = [], sections = [], collections = [], routes = [];
  const seen = new Map();
  for (const file of files) {
    const rel = relative(root, file).split(sep).join("/");
    const route = routeOf(rel);
    const src = readFileSync(file, "utf8");
    const sf = ts.createSourceFile(rel, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const visit = (node) => {
      if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && ACCESSORS.has(node.expression.text)) {
        const name = node.expression.text;
        const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
        const a0 = lit(node.arguments[0]);
        if (a0 !== undefined) {
          if (name === "c") {
            const def = lit(node.arguments[1]) ?? "";
            let type = "text";
            const opts = node.arguments[2];
            if (opts && ts.isObjectLiteralExpression(opts)) {
              for (const p of opts.properties) {
                if (ts.isPropertyAssignment(p) && p.name.getText(sf) === "type") type = lit(p.initializer) ?? "text";
              }
            }
            const prev = seen.get(a0);
            if (prev !== undefined && prev !== def) throw new Error(`duplicate key "${a0}" with different defaults in ${rel}:${line}`);
            if (prev === undefined) { seen.set(a0, def); fields.push({ key: a0, default: def, type, route, file: rel, line }); }
          } else if (name === "section") {
            sections.push({ key: a0, route, file: rel, line });
          } else if (name === "collection") {
            collections.push({ name: a0, route, file: rel, line });
          } else if (name === "meta") {
            const obj = node.arguments[1];
            let title = "", description = "";
            if (obj && ts.isObjectLiteralExpression(obj)) {
              for (const p of obj.properties) {
                if (!ts.isPropertyAssignment(p)) continue;
                const k = p.name.getText(sf);
                if (k === "title") title = lit(p.initializer) ?? "";
                if (k === "description") description = lit(p.initializer) ?? "";
              }
            }
            routes.push({ route: a0, file: rel, title, description });
          }
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(sf);
  }
  const byRoute = (a, b) => a.route.localeCompare(b.route) || a.line - b.line;
  return {
    generatedAt: "",
    fields: fields.sort(byRoute),
    sections: sections.sort(byRoute),
    collections: collections.sort(byRoute),
    routes: routes.sort((a, b) => a.route.localeCompare(b.route)),
  };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const files = [...walk(join(ROOT, "app")), ...walk(join(ROOT, "components"))];
  const manifest = scanFiles(files, ROOT);
  const body = JSON.stringify({ ...manifest, generatedAt: "build" }, null, 2) + "\n";
  if (process.argv.includes("--check")) {
    const current = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
    if (current !== body) {
      console.error("lib/content/manifest.json is stale. Run: npm run content:manifest");
      process.exit(1);
    }
    console.log(`manifest ok: ${manifest.fields.length} fields, ${manifest.sections.length} sections, ${manifest.collections.length} collections, ${manifest.routes.length} routes`);
  } else {
    writeFileSync(OUT, body);
    console.log(`wrote ${relative(ROOT, OUT)}: ${manifest.fields.length} fields`);
  }
}
```

`generatedAt` is the constant `"build"` on purpose: a timestamp would make `--check` fail on every run.

- [ ] **Step 4: Implement `scripts/fetch-content.mjs`**

```js
#!/usr/bin/env node
/* Runs before `next build`. Writes .content/snapshot.json from Supabase, or an
   empty snapshot when the project is not configured, so the site always
   builds from its in-code defaults at minimum.

   CONTENT_SOURCE=draft reads the draft tables (preview builds);
   otherwise the newest ready publish is used. */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(import.meta.url), "..", "..");
const OUT_DIR = join(ROOT, ".content");
const OUT = join(OUT_DIR, "snapshot.json");
const EMPTY = { content: {}, collections: {}, settings: {} };

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function rest(path) {
  const res = await fetch(`${url}/rest/v1/${path}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`);
  return res.json();
}

function fold(rows, k, v) {
  return Object.fromEntries(rows.map((r) => [r[k], r[v]]));
}

async function load() {
  if (!url || !key) { console.log("content: no Supabase env, building from defaults"); return EMPTY; }
  if (process.env.CONTENT_SOURCE === "draft") {
    const [content, collections, settings] = await Promise.all([
      rest("content?select=key,value"), rest("collections?select=name,items"), rest("settings?select=key,value"),
    ]);
    console.log(`content: drafts (${content.length} keys)`);
    return { content: fold(content, "key", "value"), collections: fold(collections, "name", "items"), settings: fold(settings, "key", "value") };
  }
  const rows = await rest("publishes?select=snapshot,created_at&status=eq.ready&order=created_at.desc&limit=1");
  if (!rows.length) { console.log("content: nothing published yet, building from defaults"); return EMPTY; }
  console.log(`content: publish from ${rows[0].created_at}`);
  return rows[0].snapshot;
}

mkdirSync(OUT_DIR, { recursive: true });
try {
  writeFileSync(OUT, JSON.stringify(await load()));
} catch (err) {
  console.warn(`content: fetch failed (${err.message}); building from defaults`);
  writeFileSync(OUT, JSON.stringify(EMPTY));
}
```

- [ ] **Step 5: Run** — `npx vitest run tests/manifest.test.ts` → PASS. `npm run content:manifest` writes `lib/content/manifest.json` (empty lists for now; that is expected). `npm run content:fetch` prints "no Supabase env" and writes `.content/snapshot.json`.

- [ ] **Step 6: Commit**

```bash
git add scripts/fetch-content.mjs scripts/content-manifest.mjs lib/content/manifest.json tests/manifest.test.ts tests/fixtures
git commit -m "Add content fetch step and manifest generator" -m "Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

## Phase 2 — Wrap every string

The rule, applied file by file. One commit per file group. After each group: `npm run content:manifest && npm run typecheck && npx next build` must pass and the rendered HTML in `out/` must be byte-for-byte the same text as before (compare with `git stash`-free approach: build once before starting Phase 2 to `out-before/`, then diff each page's visible text with `node scripts/check-links.mjs out` still green and `diff -r out-before out` showing only the `manifest`/hash noise, never copy).

**The wrapping rule**

1. Add `import { c, section, collection, meta } from "@/lib/content";` (only the ones used).
2. Every user-visible string literal in JSX or in a local `const` array → `c("<route>.<section>.<field>", "<the literal>")`. Multi-line paragraphs and anything with a link → `{ type: "rich" }`. `href`s that are content (partner sites, mail addresses) → `{ type: "url" }`. Component labels that are code (`aria-label`, `id`, keys) are **not** content.
3. Each top-level section of a page is wrapped: `{section("<route>.<section>") && (<Section />)}`.
4. `export const metadata: Metadata = {...}` → `export const metadata: Metadata = meta("<route>", { title, description })` (spread other fields after).
5. Arrays that mirror a collection → `collection("<name>", COLLECTIONS.<name>.schema, COLLECTIONS.<name>.defaults)`.
6. Client components (`"use client"`) cannot import `@/lib/content`. They receive already-resolved strings via props from the server component that renders them. `Provisioning.tsx`, `Partners.tsx`, `InquiryForm.tsx`, `PersonCard.tsx`, `Nav.tsx` are client components: give each a `copy` prop typed as an object of strings, with the server parent building it through `c()`.

**Route ids:** `/` → `home`; `/platform/os` → `platform.os`; `/company/team` → `company.team`; shared → `global`.

### Task 5: Home sections

**Files:** `app/page.tsx`, `components/home/{Hero,Partners,Proof,QRCheckIn,Queue,DoctorConsole,Pharmacy,CareFlow,Prescreen,Provisioning,Architecture,Trust,Closing}.tsx`

- [ ] **Step 1: Snapshot the current output** — `npx next build && cp -r out out-before` (add `/out-before` to `.gitignore`).

- [ ] **Step 2: Wrap `Hero.tsx`** — worked example, apply the same to the others:

```tsx
import { c } from "@/lib/content";
// …
<h1 className="t-hero">
  {c("home.hero.title", "Healthcare,")}
  <br />
  <span className="t-drop">{c("home.hero.title_drop", "connected.")}</span>
</h1>
<p className="t-lead">{c("home.hero.lead", "<existing lead verbatim>", { type: "rich" })}</p>
<Link href="/platform" className="btn btn-invert">{c("home.hero.cta_primary", "Explore the platform")}</Link>
<Link href="/company/contact" className="btn btn-invert-ghost">{c("home.hero.cta_secondary", "Talk to us")}</Link>
```

The surface strip labels become `c("home.hero.strip.patient", "PATIENT")` etc.

- [ ] **Step 3: `Partners.tsx`** is a client component. Split: `components/home/Partners.tsx` (server) computes `const items = collection("partners", COLLECTIONS.partners.schema, COLLECTIONS.partners.defaults)` and `eyebrow = c("home.partners.eyebrow", "<existing>")` then renders `<PartnersMarquee items={items} eyebrow={eyebrow} />` from a new `components/home/PartnersMarquee.tsx` (the existing client code, taking props instead of the local array).

- [ ] **Step 4: `Provisioning.tsx`** (client) gets a `copy` prop: `{ eyebrow, title, titleDrop, lead, line, workspaceLabel, ready, hospitalLabel, cityLabel, illustration, phases: {t,k}[], chips: string[], rows: { hospital, tenant, admin, isolation, isolationValue } }`. Create `components/home/ProvisioningSection.tsx` (server) that builds `copy` with `c()` keys under `home.provisioning.*` and renders `<Provisioning copy={copy} />`. Update `app/page.tsx` to import `ProvisioningSection`.

- [ ] **Step 5: `Proof.tsx`** → `collection("proof", …)`; eyebrow/labels via `c("home.proof.*")`.

- [ ] **Step 6: Wrap the remaining home components** (`QRCheckIn`, `Queue`, `DoctorConsole`, `Pharmacy`, `CareFlow`, `Prescreen`, `Architecture`, `Trust`, `Closing`) with keys `home.qr.*`, `home.queue.*`, `home.doctor.*`, `home.pharmacy.*`, `home.careflow.*`, `home.prescreen.*`, `home.architecture.*`, `home.trust.*`, `global.closing.*`. Demo interface values inside mock UIs (queue numbers, names) are content too: `c("home.queue.demo.patient_1", "…")` — the founder must be able to change them.

- [ ] **Step 7: Section gates in `app/page.tsx`**

```tsx
{section("home.partners") && <Partners />}
{section("home.proof") && <Proof />}
{section("home.qr") && <QRCheckIn />}
{section("home.queue") && <Queue />}
{section("home.doctor") && <DoctorConsole />}
{section("home.pharmacy") && <Pharmacy />}
{section("home.careflow") && <CareFlow />}
{section("home.prescreen") && <Prescreen />}
{section("home.provisioning") && <ProvisioningSection />}
{section("home.architecture") && <Architecture />}
{section("home.trust") && <Trust />}
{section("home.closing") && <Closing />}
```
The hero is not gated (a page without a hero is a broken page).

- [ ] **Step 8: Verify** — `npm run content:manifest && npm run typecheck && npx next build && node scripts/check-links.mjs out`, then:

```bash
node -e "
const {readFileSync}=require('fs');const strip=s=>s.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const a=strip(readFileSync('out-before/index.html','utf8')),b=strip(readFileSync('out/index.html','utf8'));
console.log(a===b?'home text identical':'HOME TEXT CHANGED');process.exit(a===b?0:1)"
```
Expected: `home text identical`.

- [ ] **Step 9: Commit**

```bash
git add app/page.tsx components/home lib/content/manifest.json .gitignore
git commit -m "Address every home-page string through the content layer" -m "Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

### Task 6: Global chrome — Nav, Footer, layout metadata

**Files:** `components/Nav.tsx` (client) → new server wrapper `components/NavServer.tsx`; `components/Footer.tsx`; `app/layout.tsx`

- [ ] **Step 1:** `NavServer.tsx` resolves `collection("nav", …)`, `accessRoutes`, and strings (`global.nav.signin`, `global.nav.talk`, `global.nav.menu`) and renders `<Nav groups={…} copy={…} />`. `Nav.tsx` takes props instead of importing `@/lib/site`.
- [ ] **Step 2:** `Footer.tsx` (server) → `collection("footerColumns", …)`, strings `global.footer.*` (tagline, address line, legal line, mail addresses with `{ type: "url" }`).
- [ ] **Step 3:** `app/layout.tsx`: `TITLE`/`DESCRIPTION` → `c("global.seo.title", …)`, `c("global.seo.description", …)`; replace `<Nav />` with `<NavServer />`. Announcement bar: `const ann = SettingsSchema.shape.announcement.parse(snapshot.settings.announcement ?? undefined)` via a new export `setting(key, schema, fallback)` added to `lib/content/index.ts`:

```ts
export function setting<T>(key: string, schema: ZodType<T>, fallback: T): T {
  const p = schema.safeParse(snapshot.settings[key]);
  return p.success ? p.data : fallback;
}
```
Render `<AnnouncementBar text href />` (new, server, `components/AnnouncementBar.tsx`: a single line on `--color-ink` ground, mono, above the nav) only when `ann.on`.
- [ ] **Step 4:** Verify as in Task 5 step 8 across all pages: loop every `out-before/**/index.html` against `out/**/index.html` — all identical.
- [ ] **Step 5:** Commit — `"Route navigation, footer and global metadata through the content layer"`.

### Task 7: Sub-pages, group A — platform (9 routes)

**Files:** `app/platform/page.tsx`, `app/platform/{os,doctor-console,apnemeds,patient-app,hq,ai,architecture}/page.tsx`

- [ ] Apply the wrapping rule with route ids `platform`, `platform.os`, …; `careSequence` becomes `collection("careSequence", …)`; each `Band`/`CTABand` gated by `section()`. `metadata` through `meta()`.
- [ ] Verify (text identical for all 9), commit — `"Wrap platform pages"`.

### Task 8: Sub-pages, group B — audiences (8 routes)

**Files:** `app/hospitals/page.tsx`, `app/hospitals/onboarding/page.tsx`, `app/doctors/page.tsx`, `app/doctors/join/page.tsx`, `app/patients/page.tsx`, `app/patients/qr-check-in/page.tsx`, `app/pharmacy/page.tsx`, `app/access/page.tsx` + `app/access/{doctor,hospital,patient,pharmacy}/page.tsx` (12 files)

- [ ] Same rule. `InquiryForm` field labels/placeholders are content: pass `fields` built with `c("hospitals.onboarding.form.org.label", …)`. Access pages use `collection("accessRoutes", …)`.
- [ ] Verify, commit — `"Wrap audience and access pages"`.

### Task 9: Sub-pages, group C — company, legal, misc (10 routes)

**Files:** `app/company/{about,careers,contact,security,team}/page.tsx`, `app/legal/{privacy,terms}/page.tsx`, `app/offline/page.tsx`, `app/not-found.tsx`

- [ ] `team` → `collection("team", …)`; `careers` → `collection("careers", …)` rendering only `open` roles; legal pages render `collection("legal", …)` body through a tiny markdown-subset renderer `components/page/Rich.tsx`:

```tsx
/* Renders the rich subset: paragraphs split on blank lines, `**bold**`,
   `[text](href)`, and lines starting with "- " as a list. Nothing else. */
export function Rich({ text, className }: { text: string; className?: string }) {
  const blocks = text.trim().split(/\n{2,}/);
  return (
    <div className={className}>
      {blocks.map((b, i) =>
        b.split("\n").every((l) => l.startsWith("- ")) ? (
          <ul key={i}>{b.split("\n").map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}</ul>
        ) : (
          <p key={i}>{inline(b)}</p>
        ),
      )}
    </div>
  );
}
function inline(s: string) {
  const out: React.ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0, m: RegExpExecArray | null, k = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    out.push(m[1] !== undefined ? <strong key={k++}>{m[1]}</strong> : <a key={k++} href={m[3]}>{m[2]}</a>);
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}
```
Add `tests/rich.test.ts` covering paragraphs, bold, link, list (render with `react-dom/server` `renderToStaticMarkup`; install `@testing-library/react` is not needed).
- [ ] Every `c()` rich field on any page renders through `<Rich>` when it contains a newline or `[`; otherwise as text. Implement this once in `components/page/Text.tsx`: `export const Text = ({ s }: { s: string }) => /\n|\[|\*\*/.test(s) ? <Rich text={s} /> : <>{s}</>;`
- [ ] Verify all 31 routes identical; delete `out-before`; commit — `"Wrap company, legal and utility pages"`.

### Task 10: Manifest freshness and copy guards in `npm run check`

**Files:** `scripts/check-links.mjs`, `lib/content/manifest.json`

- [ ] Add to `check-links.mjs` after the existing checks:

```js
/* 4. The admin is hidden: never in the sitemap, and every exported admin
      page carries noindex. */
const sitemap = readFileSync(join(ROOT, "sitemap.xml"), "utf8");
if (/\/admin\//.test(sitemap)) failures.push("sitemap.xml lists /admin/");
if (existsSync(join(ROOT, "admin", "index.html"))) {
  const admin = readFileSync(join(ROOT, "admin", "index.html"), "utf8");
  if (!/name="robots" content="noindex/.test(admin)) failures.push("admin/index.html lacks noindex");
}
/* 5. No form falls back to mailto. */
for (const p of pages) if (/action="mailto:|href="mailto:[^"]*\?subject=/.test(readFileSync(p, "utf8"))) failures.push(`${p}: mailto form`);
```
(`pages` is the array `walk(ROOT)` already builds; reuse it.)
- [ ] `npm run check` passes end to end (prebuild now runs fetch + manifest `--check`).
- [ ] Commit — `"Guard admin hiding and form endpoints in the site check"`.

---

## Phase 3 — Supabase

### Task 11: Schema, RLS, triggers, storage

**Files:**
- Create: `supabase/config.toml`, `supabase/migrations/0001_init.sql`, `supabase/README.md`

- [ ] **Step 1: `supabase/config.toml`** — `npx supabase init` produces it; set `[auth] enable_signup = false` and `[auth.mfa.totp] enroll_enabled = true, verify_enabled = true`.

- [ ] **Step 2: `supabase/migrations/0001_init.sql`**

```sql
-- Website control room. Drafts live in content/collections/settings;
-- a publish freezes them into publishes.snapshot, which the build reads.
create extension if not exists pgcrypto;

create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null check (role in ('owner','editor')),
  invited_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.content (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

create table public.collections (
  name text primary key,
  items jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

create table public.settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

create table public.publishes (
  id uuid primary key default gen_random_uuid(),
  snapshot jsonb not null,
  note text,
  status text not null default 'building' check (status in ('building','ready','error')),
  deployment_id text,
  error text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create index publishes_ready_idx on public.publishes (created_at desc) where status = 'ready';

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  source text not null check (source in ('contact','hospital-onboarding','doctor-join','careers')),
  fields jsonb not null,
  status text not null default 'new' check (status in ('new','replied','archived')),
  notes text not null default '',
  ip_hash text,
  user_agent text,
  created_at timestamptz not null default now()
);
create index enquiries_status_idx on public.enquiries (status, created_at desc);

create table public.rate_limits (
  ip_hash text not null,
  window_start timestamptz not null,
  count int not null default 1,
  primary key (ip_hash, window_start)
);

create table public.media (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,
  url text not null,
  alt text not null default '',
  width int, height int, bytes int,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.audit (
  id bigint generated always as identity primary key,
  actor uuid,
  "table" text not null,
  row_key text not null,
  before jsonb,
  after jsonb,
  at timestamptz not null default now()
);
create index audit_at_idx on public.audit (at desc);

-- who is an admin
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid() and role = 'owner');
$$;

-- audit trigger
create or replace function public.write_audit() returns trigger
language plpgsql security definer set search_path = public as $$
declare k text;
begin
  k := coalesce(
    case tg_table_name
      when 'content' then coalesce(new.key, old.key)
      when 'collections' then coalesce(new.name, old.name)
      when 'settings' then coalesce(new.key, old.key)
      else coalesce(new.id::text, old.id::text)
    end, '');
  insert into public.audit (actor, "table", row_key, before, after)
  values (auth.uid(), tg_table_name, k, to_jsonb(old), to_jsonb(new));
  return coalesce(new, old);
end $$;

create trigger content_audit after insert or update or delete on public.content for each row execute function public.write_audit();
create trigger collections_audit after insert or update or delete on public.collections for each row execute function public.write_audit();
create trigger settings_audit after insert or update or delete on public.settings for each row execute function public.write_audit();
create trigger publishes_audit after insert or update on public.publishes for each row execute function public.write_audit();
create trigger enquiries_audit after update or delete on public.enquiries for each row execute function public.write_audit();
create trigger media_audit after insert or delete on public.media for each row execute function public.write_audit();
create trigger admins_audit after insert or delete on public.admins for each row execute function public.write_audit();

-- touch updated_at / updated_by
create or replace function public.touch() returns trigger language plpgsql as $$
begin new.updated_at := now(); new.updated_by := auth.uid(); return new; end $$;
create trigger content_touch before insert or update on public.content for each row execute function public.touch();
create trigger collections_touch before insert or update on public.collections for each row execute function public.touch();
create trigger settings_touch before insert or update on public.settings for each row execute function public.touch();

-- RLS
alter table public.admins enable row level security;
alter table public.content enable row level security;
alter table public.collections enable row level security;
alter table public.settings enable row level security;
alter table public.publishes enable row level security;
alter table public.enquiries enable row level security;
alter table public.rate_limits enable row level security;
alter table public.media enable row level security;
alter table public.audit enable row level security;

create policy admins_select on public.admins for select to authenticated using (public.is_admin());
create policy admins_delete on public.admins for delete to authenticated using (public.is_owner() and user_id <> auth.uid());

create policy content_all on public.content for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy collections_all on public.collections for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy settings_all on public.settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy media_all on public.media for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy publishes_select on public.publishes for select to authenticated using (public.is_admin());
-- inserts/updates only through the publish function (service role)

create policy enquiries_select on public.enquiries for select to authenticated using (public.is_admin());
create policy enquiries_update on public.enquiries for update to authenticated using (public.is_admin()) with check (public.is_admin());
-- no insert policy: the enquiry function inserts with the service role

create policy audit_select on public.audit for select to authenticated using (public.is_admin());
-- rate_limits: service role only (no policies)

-- Storage
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/png','image/jpeg','image/webp','image/svg+xml','image/gif'])
on conflict (id) do nothing;
create policy media_public_read on storage.objects for select to public using (bucket_id = 'media');
create policy media_admin_write on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
create policy media_admin_delete on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_admin());
```

- [ ] **Step 3: `supabase/README.md`** — the founder's runbook: create project → `npx supabase link --project-ref <ref>` → `npx supabase db push` → set secrets (`npx supabase secrets set VERCEL_DEPLOY_HOOK_PROD=… VERCEL_DEPLOY_HOOK_PREVIEW=… VERCEL_TOKEN=… VERCEL_PROJECT_ID=… IP_HASH_SALT=$(openssl rand -hex 16)`) → `npx supabase functions deploy` → seed the owner:

```sql
-- run once in the SQL editor after inviting yourself from Authentication > Users
insert into public.admins (user_id, email, role)
select id, email, 'owner' from auth.users where email = 'er.devfaldu@gmail.com';
```

- [ ] **Step 4: Verify locally if Docker is available** — `npx supabase start && npx supabase db reset`; otherwise `npx supabase db lint` on the migration for syntax. Record which was run in the commit message.

- [ ] **Step 5: Commit** — `"Add Supabase schema, RLS and storage for the website control room"`.

### Task 12: Edge Functions

**Files:** `supabase/functions/_shared/{cors.ts,auth.ts,clients.ts}`, `supabase/functions/{enquiry,publish,preview,deploy-status,invite}/index.ts`, `supabase/functions/enquiry/index.test.ts`

**Interfaces:**
- `POST /functions/v1/enquiry` — form-urlencoded or JSON `{ source, website, ...fields }` → `303` to `/thanks/?from=<source>` or `{ ok: true }`; errors `303 /thanks/?error=rate|invalid` or JSON 400/429.
- `POST /functions/v1/publish` `{ note?: string; revertOf?: string }` → `{ id, jobId }`.
- `POST /functions/v1/preview` `{}` → `{ jobId }`.
- `GET /functions/v1/deploy-status?publishId=` → `{ status: "building"|"ready"|"error", url?: string }` and updates the row.
- `POST /functions/v1/invite` `{ email }` → `{ ok: true }` (owner only).

- [ ] **Step 1: `_shared/clients.ts`**

```ts
import { createClient } from "npm:@supabase/supabase-js@2";
export const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
export const service = () => createClient(SUPABASE_URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
export const asUser = (jwt: string) => createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: `Bearer ${jwt}` } }, auth: { persistSession: false } });
```

- [ ] **Step 2: `_shared/auth.ts`**

```ts
import { asUser, service } from "./clients.ts";
export async function requireAdmin(req: Request, role: "editor" | "owner" = "editor") {
  const jwt = req.headers.get("authorization")?.replace(/^Bearer /i, "");
  if (!jwt) throw new Response("unauthorised", { status: 401 });
  const { data: { user } } = await asUser(jwt).auth.getUser();
  if (!user) throw new Response("unauthorised", { status: 401 });
  const { data: admin } = await service().from("admins").select("role").eq("user_id", user.id).maybeSingle();
  if (!admin || (role === "owner" && admin.role !== "owner")) throw new Response("forbidden", { status: 403 });
  // MFA: the JWT must be aal2
  const payload = JSON.parse(atob(jwt.split(".")[1]));
  if (payload.aal !== "aal2") throw new Response("mfa required", { status: 403 });
  return { user, role: admin.role as "owner" | "editor" };
}
```

- [ ] **Step 3: `_shared/cors.ts`**

```ts
const ORIGINS = ["https://apnedoctors.in", "https://www.apnedoctors.in", "http://localhost:4310", "http://localhost:4399"];
export function cors(req: Request, extra: Record<string, string> = {}) {
  const o = req.headers.get("origin") ?? "";
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) || /\.vercel\.app$/.test(new URL(o || "http://x").hostname) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization, content-type", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", ...extra };
}
export const json = (req: Request, body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...cors(req) } });
```

- [ ] **Step 4: `enquiry/index.ts`** — write the test first (`index.test.ts`, run with `deno test --allow-env --allow-net`): honeypot filled → 303 `/thanks/?error=invalid`; unknown source → 400 JSON; form POST → 303 `/thanks/?from=contact`; sixth request in an hour from one IP → 429 / `?error=rate`. Then:

```ts
import { service } from "../_shared/clients.ts";
import { cors, json } from "../_shared/cors.ts";

const SOURCES = new Set(["contact", "hospital-onboarding", "doctor-join", "careers"]);
const SITE = Deno.env.get("SITE_URL") ?? "https://apnedoctors.in";
const LIMIT = 5;

async function ipHash(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "0";
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + Deno.env.get("IP_HASH_SALT")));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "method" }, 405);
  const isForm = (req.headers.get("content-type") ?? "").includes("application/x-www-form-urlencoded");
  const body: Record<string, string> = isForm
    ? Object.fromEntries([...(await req.formData()).entries()].map(([k, v]) => [k, String(v)]))
    : await req.json();
  const fail = (code: "invalid" | "rate", status: number) =>
    isForm ? Response.redirect(`${SITE}/thanks/?error=${code}`, 303) : json(req, { error: code }, status);

  const { source, website, ...fields } = body;
  if (website) return fail("invalid", 400);            // honeypot
  if (!SOURCES.has(source)) return fail("invalid", 400);
  if (!Object.values(fields).some((v) => v.trim())) return fail("invalid", 400);

  const db = service();
  const hash = await ipHash(req);
  const window = new Date(); window.setMinutes(0, 0, 0);
  const { data: rl } = await db.from("rate_limits").upsert({ ip_hash: hash, window_start: window.toISOString(), count: 1 }, { onConflict: "ip_hash,window_start", ignoreDuplicates: true }).select().maybeSingle();
  const { data: row } = await db.rpc("bump_rate_limit", { p_hash: hash, p_window: window.toISOString() });
  if ((row ?? rl?.count ?? 0) > LIMIT) return fail("rate", 429);

  const clean = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k.slice(0, 64), v.trim().slice(0, 4000)]));
  const { error } = await db.from("enquiries").insert({ source, fields: clean, ip_hash: hash, user_agent: req.headers.get("user-agent")?.slice(0, 300) });
  if (error) return isForm ? Response.redirect(`${SITE}/thanks/?error=invalid`, 303) : json(req, { error: "store" }, 500);
  return isForm ? Response.redirect(`${SITE}/thanks/?from=${source}`, 303) : json(req, { ok: true });
}

Deno.serve(handle);
```

Add to the migration (new file `0002_rate_limit.sql`):

```sql
create or replace function public.bump_rate_limit(p_hash text, p_window timestamptz) returns int
language sql security definer set search_path = public as $$
  insert into public.rate_limits (ip_hash, window_start, count) values (p_hash, p_window, 1)
  on conflict (ip_hash, window_start) do update set count = rate_limits.count + 1
  returning count;
$$;
```
and remove the `upsert` line from the function once `bump_rate_limit` exists (the RPC alone is enough).

- [ ] **Step 5: `publish/index.ts`**

```ts
import { requireAdmin } from "../_shared/auth.ts";
import { service } from "../_shared/clients.ts";
import { cors, json } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors(req) });
  try {
    const { user } = await requireAdmin(req);
    const { note, revertOf } = await req.json().catch(() => ({}));
    const db = service();
    let snapshot: unknown;
    if (revertOf) {
      const { data } = await db.from("publishes").select("snapshot").eq("id", revertOf).single();
      if (!data) return json(req, { error: "not found" }, 404);
      snapshot = data.snapshot;
    } else {
      const [c, k, s] = await Promise.all([db.from("content").select("key,value"), db.from("collections").select("name,items"), db.from("settings").select("key,value")]);
      snapshot = {
        content: Object.fromEntries((c.data ?? []).map((r) => [r.key, r.value])),
        collections: Object.fromEntries((k.data ?? []).map((r) => [r.name, r.items])),
        settings: Object.fromEntries((s.data ?? []).map((r) => [r.key, r.value])),
      };
    }
    const { data: pub, error } = await db.from("publishes").insert({ snapshot, note: note ?? (revertOf ? `revert of ${revertOf}` : null), created_by: user.id }).select("id").single();
    if (error || !pub) return json(req, { error: "insert" }, 500);
    const hook = await fetch(Deno.env.get("VERCEL_DEPLOY_HOOK_PROD")!, { method: "POST" });
    if (!hook.ok) {
      await db.from("publishes").update({ status: "error", error: `deploy hook ${hook.status}` }).eq("id", pub.id);
      return json(req, { error: "deploy hook failed", id: pub.id }, 502);
    }
    const { job } = await hook.json();
    await db.from("publishes").update({ deployment_id: job?.id ?? null }).eq("id", pub.id);
    return json(req, { id: pub.id, jobId: job?.id ?? null });
  } catch (e) { return e instanceof Response ? e : json(req, { error: String(e) }, 500); }
});
```

- [ ] **Step 6: `preview/index.ts`** — same guard; `POST` to `VERCEL_DEPLOY_HOOK_PREVIEW`; returns `{ jobId }`.

- [ ] **Step 7: `deploy-status/index.ts`**

```ts
import { requireAdmin } from "../_shared/auth.ts";
import { service } from "../_shared/clients.ts";
import { cors, json } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors(req) });
  try {
    await requireAdmin(req);
    const url = new URL(req.url);
    const target = url.searchParams.get("target") ?? "production"; // or "preview"
    const publishId = url.searchParams.get("publishId");
    const res = await fetch(`https://api.vercel.com/v6/deployments?projectId=${Deno.env.get("VERCEL_PROJECT_ID")}&target=${target}&limit=1`, { headers: { Authorization: `Bearer ${Deno.env.get("VERCEL_TOKEN")}` } });
    const { deployments } = await res.json();
    const d = deployments?.[0];
    if (!d) return json(req, { status: "building" });
    const status = d.readyState === "READY" ? "ready" : d.readyState === "ERROR" || d.readyState === "CANCELED" ? "error" : "building";
    if (publishId && status !== "building") await service().from("publishes").update({ status, error: status === "error" ? d.readyState : null }).eq("id", publishId).eq("status", "building");
    return json(req, { status, url: d.url ? `https://${d.url}` : undefined, createdAt: d.createdAt });
  } catch (e) { return e instanceof Response ? e : json(req, { error: String(e) }, 500); }
});
```

- [ ] **Step 8: `invite/index.ts`** — `requireAdmin(req, "owner")`; `service().auth.admin.inviteUserByEmail(email, { redirectTo: SITE + "/admin/" })`; insert `{ user_id, email, role: "editor", invited_by }` into `admins`; return `{ ok: true }`.

- [ ] **Step 9: Run** — `cd supabase/functions && deno test --allow-env --allow-net enquiry/` (mock `service()` via an env flag `TEST_STUB=1` that swaps in an in-memory stub in `_shared/clients.ts`). `deno check **/index.ts` passes.

- [ ] **Step 10: Commit** — `"Add edge functions for enquiries, publishing, preview, deploy status and invites"`.

---

## Phase 4 — Admin shell

### Task 13: Browser client, router, admin page skeleton with noindex

**Files:** `lib/supabase/browser.ts`, `lib/admin/router.ts`, `app/admin/layout.tsx`, `app/admin/page.tsx`, `components/admin/AdminApp.tsx`, `components/admin/NotConfigured.tsx`, `tests/router.test.ts`, `vercel.json`, `app/sitemap.ts`

**Interfaces:**
- `getSupabase(): SupabaseClient | null` (null when env missing); `isConfigured(): boolean`; `FUNCTIONS_URL`.
- `parseHash(hash: string): Route` where `Route = { module: "overview"|"pages"|"collections"|"inbox"|"media"|"seo"|"publish"|"settings"; id?: string }`; `toHash(route: Route): string`; `useRoute(): [Route, (r: Route) => void]`.

- [ ] **Step 1: Test the router**

```ts
// tests/router.test.ts
import { describe, it, expect } from "vitest";
import { parseHash, toHash } from "@/lib/admin/router";
describe("hash router", () => {
  it("defaults to overview", () => expect(parseHash("")).toEqual({ module: "overview" }));
  it("parses module and id", () => expect(parseHash("#/pages/platform.os")).toEqual({ module: "pages", id: "platform.os" }));
  it("rejects unknown modules", () => expect(parseHash("#/nope")).toEqual({ module: "overview" }));
  it("round-trips", () => expect(toHash({ module: "collections", id: "team" })).toBe("#/collections/team"));
});
```

- [ ] **Step 2: Implement**

```ts
// lib/admin/router.ts
import { useEffect, useState } from "react";
export const MODULES = ["overview", "pages", "collections", "inbox", "media", "seo", "publish", "settings"] as const;
export type Module = (typeof MODULES)[number];
export type Route = { module: Module; id?: string };
export function parseHash(hash: string): Route {
  const [, m, id] = hash.replace(/^#\/?/, "").split("/");
  const parts = hash.replace(/^#\/?/, "").split("/");
  const mod = parts[0] as Module;
  if (!MODULES.includes(mod)) return { module: "overview" };
  return parts[1] ? { module: mod, id: decodeURIComponent(parts[1]) } : { module: mod };
}
export const toHash = (r: Route) => `#/${r.module}${r.id ? `/${encodeURIComponent(r.id)}` : ""}`;
export function useRoute(): [Route, (r: Route) => void] {
  const [route, set] = useState<Route>({ module: "overview" });
  useEffect(() => {
    const read = () => set(parseHash(window.location.hash));
    read(); window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  return [route, (r) => { window.location.hash = toHash(r); }];
}
```
(Remove the unused destructuring line `const [, m, id]` — it is shown only to make the point that `parts` is the single source.)

```ts
// lib/supabase/browser.ts
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const isConfigured = () => Boolean(url && anon);
export const FUNCTIONS_URL = url ? `${url}/functions/v1` : "";
let client: SupabaseClient | null = null;
export function getSupabase() {
  if (!isConfigured()) return null;
  return (client ??= createClient(url!, anon!, { auth: { persistSession: true, autoRefreshToken: true } }));
}
```

```tsx
// app/admin/layout.tsx
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Control room", robots: { index: false, follow: false, nocache: true } };
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div data-admin className="min-h-screen" style={{ background: "var(--color-deep)", color: "#e6ebf0" }}>{children}</div>;
}
```
The root layout renders `NavServer`/`Footer` for everything; hide them under `/admin` with CSS in `globals.css`: `body:has([data-admin]) > header, body:has([data-admin]) > footer { display: none }` (check the actual wrappers `layout.tsx` renders and target those).

```tsx
// app/admin/page.tsx
import { AdminApp } from "@/components/admin/AdminApp";
export default function AdminPage() { return <AdminApp />; }
```

```tsx
// components/admin/AdminApp.tsx
"use client";
import { isConfigured } from "@/lib/supabase/browser";
import { NotConfigured } from "./NotConfigured";
export function AdminApp() {
  if (!isConfigured()) return <NotConfigured />;
  return <p className="p-10 mono text-[12px]">CONTROL ROOM · AUTH NEXT</p>;
}
```
`NotConfigured` — a centred card: eyebrow `CONTROL ROOM`, title "Not configured.", one paragraph naming the two `NEXT_PUBLIC_SUPABASE_*` variables.

- [ ] **Step 3: `vercel.json`** — add a header rule `{ "source": "/admin/(.*)", "headers": [{ "key": "X-Robots-Tag", "value": "noindex, nofollow" }] }` and, in the CSP, extend `connect-src 'self' https://*.supabase.co wss://*.supabase.co`, `img-src 'self' data: https://*.supabase.co`, `form-action 'self' https://*.supabase.co`. (`*.supabase.co` is bounded to the project host at Task 19 once the ref is known.)

- [ ] **Step 4:** `app/sitemap.ts` already lists routes explicitly; add a comment that `/admin/` and `/thanks/` are deliberately absent. `robots.ts` unchanged.

- [ ] **Step 5: Verify** — `npm run check` passes; `out/admin/index.html` contains `noindex`; `out/sitemap.xml` has no `/admin/`. Open `http://localhost:4399/admin/` after `npm run preview` → "Not configured." screen (no env locally).

- [ ] **Step 6: Commit** — `"Add hidden admin entry with hash router and not-configured state"`.

### Task 14: Auth — sign-in, TOTP enrolment, TOTP challenge, admin gate

**Files:** `components/admin/auth/{SignIn,MfaEnrol,MfaChallenge}.tsx`, `components/admin/useSession.ts`, `components/admin/AdminApp.tsx`, `components/admin/ui.tsx`

**Interfaces:**
- `useSession(): { state: "loading" | "signed-out" | "needs-enrol" | "needs-challenge" | "no-access" | "ready"; user: User | null; admin: { role: "owner"|"editor" } | null; refresh(): Promise<void>; signOut(): Promise<void> }`
- `ui.tsx`: `Button({ variant?: "primary"|"ghost"|"danger", ... })`, `Field({ label, hint?, error?, children })`, `Input`, `Textarea`, `Switch({ on, onChange, label })`, `Badge({ tone: "vital"|"live"|"alert"|"neutral" })`, `Card`, `Eyebrow`, `useToast(): (msg: string, tone?) => void` + `<Toaster/>`.

- [ ] **Step 1: `useSession.ts`**

```ts
"use client";
import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase/browser";

export type SessionState = "loading" | "signed-out" | "needs-enrol" | "needs-challenge" | "no-access" | "ready";

export function useSession() {
  const sb = getSupabase()!;
  const [state, setState] = useState<SessionState>("loading");
  const [user, setUser] = useState<User | null>(null);
  const [admin, setAdmin] = useState<{ role: "owner" | "editor" } | null>(null);

  const refresh = useCallback(async () => {
    const { data: { session } } = await sb.auth.getSession();
    if (!session) { setUser(null); setAdmin(null); setState("signed-out"); return; }
    setUser(session.user);
    const { data: aal } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
    const { data: factors } = await sb.auth.mfa.listFactors();
    const verified = factors?.totp.filter((f) => f.status === "verified") ?? [];
    if (verified.length === 0) { setState("needs-enrol"); return; }
    if (aal?.currentLevel !== "aal2") { setState("needs-challenge"); return; }
    const { data } = await sb.from("admins").select("role").eq("user_id", session.user.id).maybeSingle();
    if (!data) { setAdmin(null); setState("no-access"); return; }
    setAdmin({ role: data.role }); setState("ready");
  }, [sb]);

  useEffect(() => {
    refresh();
    const { data: sub } = sb.auth.onAuthStateChange(() => { refresh(); });
    return () => sub.subscription.unsubscribe();
  }, [sb, refresh]);

  return { state, user, admin, refresh, signOut: async () => { await sb.auth.signOut(); } };
}
```

- [ ] **Step 2: `SignIn.tsx`** — email + password form; `sb.auth.signInWithPassword`; error inline ("Wrong email or password." for any auth error — never reveal which). Dark card, eyebrow `CONTROL ROOM · SIGN IN`, title "ApneDoctors." Also a "Forgot password" link that calls `sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + "/admin/" })` and shows "If that address is an admin, a reset link is on its way."

- [ ] **Step 3: `MfaEnrol.tsx`** — `sb.auth.mfa.enroll({ factorType: "totp", friendlyName: "ApneDoctors admin" })` → show `data.totp.qr_code` (SVG data URI, in a white box) and `data.totp.secret` in mono; 6-digit input → `sb.auth.mfa.challenge({ factorId })` then `sb.auth.mfa.verify({ factorId, challengeId, code })`; on success `refresh()`. Copy: "This door has two locks. Scan with Google Authenticator, 1Password or Authy, then enter the six digits."

- [ ] **Step 4: `MfaChallenge.tsx`** — list verified factors, pick the first, challenge + verify as above; "Use a different account" → `signOut()`.

- [ ] **Step 5: `AdminApp.tsx`** switches on `state`: `loading` → skeleton row; `signed-out` → `<SignIn/>`; `needs-enrol` → `<MfaEnrol/>`; `needs-challenge` → `<MfaChallenge/>`; `no-access` → card "This account is not an admin." with sign-out; `ready` → `<Shell>` (Task 15). Also handle the password-recovery link: `onAuthStateChange` event `PASSWORD_RECOVERY` → render `<SetPassword/>` (email known; `sb.auth.updateUser({ password })`).

- [ ] **Step 6: `ui.tsx`** primitives in the design system (dark shell): inputs `bg var(--color-deep-2)`, `border 1px solid rgba(255,255,255,.09)`, focus border `--color-live`; buttons reuse `.btn .btn-invert` / `.btn-invert-ghost`; `Badge` reuses `.badge` with the same tone colours as `ControlPlane.tsx`; toasts bottom-right, mono, auto-dismiss 4s.

- [ ] **Step 7: Verify** — with a `.env.local` pointing at the real project (or a local `supabase start`), `npm run dev` → `/admin/`: wrong password shows the error; correct → QR → code → "CONTROL ROOM · READY" placeholder. Without env → still "Not configured.". `npm run typecheck` passes.

- [ ] **Step 8: Commit** — `"Add admin sign-in with mandatory TOTP and admin gate"`.

### Task 15: Shell — sidebar, topbar, module routing

**Files:** `components/admin/Shell.tsx`, `components/admin/AdminApp.tsx`

- [ ] `Shell` renders: left rail 232px (`--color-deep-2`, mono module list with active state in `--color-live`, counts badge for Inbox and Publish pending), topbar (breadcrumb from `route`, user email, role badge, "Sign out"), content area max-width 1180px. Keyboard: `g` then a letter jumps to a module (`o p c i m s u t`). Module switch via `useRoute()`:

```tsx
const [route, go] = useRoute();
const view = {
  overview: <Overview go={go} />, pages: <Pages id={route.id} go={go} />, collections: <Collections id={route.id} go={go} />,
  inbox: <Inbox id={route.id} />, media: <Media />, seo: <Seo />, publish: <Publish />, settings: <Settings role={admin.role} />,
}[route.module];
```
Until modules exist, each renders `<Placeholder name="…"/>`.
- [ ] Verify visually at 1440 and 390 (rail collapses to a top row of icons at `< 900px`). Commit — `"Add the control room shell"`.

---

## Phase 5 — Modules

### Task 16: Admin data API + diff

**Files:** `lib/admin/api.ts`, `lib/admin/diff.ts`, `tests/diff.test.ts`

**Interfaces (all in `api.ts`, all take the `SupabaseClient`):**
- `getDrafts(sb): Promise<Snapshot>`
- `setContent(sb, key, value: string | boolean | null)` — `null` deletes the row (reset to default)
- `setCollection(sb, name, items: unknown[])`, `resetCollection(sb, name)`
- `setSetting(sb, key, value | null)`
- `listPublishes(sb, limit=20)`, `latestPublished(sb): Promise<Snapshot | null>`
- `publish(sb, note?, revertOf?)`, `preview(sb)`, `deployStatus(sb, target, publishId?)`, `invite(sb, email)` — call the functions with the session JWT
- `listEnquiries(sb, { status?, source? })`, `updateEnquiry(sb, id, patch)`
- `listMedia(sb)`, `uploadMedia(sb, file, alt)`, `deleteMedia(sb, id)`
- `listAdmins(sb)`, `removeAdmin(sb, userId)`, `listAudit(sb, { actor?, table?, limit })`
- `diff.ts`: `diffSnapshots(draft: Snapshot, live: Snapshot | null, manifest: Manifest): Change[]` where `Change = { kind: "content"|"collection"|"setting"; key: string; before: unknown; after: unknown; label: string; route: string }` (a key present in neither is not a change; a draft equal to the manifest default counts as "reset" when live had a value).

- [ ] Test `diffSnapshots` with three cases: new override, removed override, unchanged. Implement. Commit — `"Add admin data API and draft diff"`.

### Task 17: Pages module

**Files:** `components/admin/modules/Pages.tsx`, `components/admin/modules/PageEditor.tsx`, `components/admin/fields/{TextField,RichField,UrlField}.tsx`

- [ ] `Pages` (no id): tree built from `manifest.routes` + `global`; each row shows route, title, count of fields, count changed (from drafts). Search box filters by route/title/default text.
- [ ] `PageEditor` (id = route id, e.g. `platform.os` or `global`): header with route link (opens the live page in a new tab), **metadata card** (title, description, OG image via media picker, noindex switch → `setSetting("meta./platform/os", …)`), then one **section card per manifest section** on that route with a `Switch` (→ `setContent("<section key>", false | null)`), containing its fields grouped in manifest order. Each field row: label = last key segment humanised, default shown as placeholder, state pill `DEFAULT`/`CHANGED`, reset icon → `setContent(key, null)`. Save on blur; unsaved guard with `beforeunload` while a write is in flight. `RichField` = textarea + a live `<Rich>` preview (import the same component the site uses).
- [ ] Verify: change `home.hero.title` → row shows `CHANGED`; reset → `DEFAULT`; the `content` table reflects it (Supabase table editor). Commit — `"Add the Pages module"`.

### Task 18: Collections module

**Files:** `components/admin/modules/{Collections,CollectionEditor}.tsx`

- [ ] `Collections`: list from `COLLECTIONS` with item counts and `CHANGED` pill when a draft exists.
- [ ] `CollectionEditor`: items list with drag handle (HTML5 drag events, no library), per-item form generated from the zod schema (`z.string` → Input; `z.boolean` → Switch; `z.number` → number Input; `z.array(z.string())` → chips input; nested `columns/links` → nested list editors; `logo`/`portrait` fields → media picker), add item (defaults from the first schema shape with a new id from `crypto.randomUUID().slice(0, 8)`), delete with confirm, **Reset collection to defaults**. Validation runs the schema on every change; invalid state blocks save and shows the zod message next to the field.
- [ ] Verify: add a partner with a media-picker logo; reorder; reset. Commit — `"Add the Collections module"`.

### Task 19: Media module + picker

**Files:** `components/admin/modules/Media.tsx`, `components/admin/MediaPicker.tsx`, `vercel.json`

- [ ] Grid of `media` rows (thumb, alt, dimensions, size, copy-URL); drop zone uploads to Storage path `${yyyy}/${mm}/${slug}-${rand}.${ext}` with `contentType`, reads dimensions via `createImageBitmap`, inserts a `media` row with the public URL. Delete blocked when the URL appears in any draft value or the latest published snapshot (search JSON text) — message names where it is used.
- [ ] `MediaPicker` — modal reusing the grid; `onPick(url)`.
- [ ] `vercel.json`: replace `https://*.supabase.co` in CSP with the exact project host `https://<ref>.supabase.co` (read from `NEXT_PUBLIC_SUPABASE_URL` in `scripts/vercel-config.mjs` at build; committed file keeps the wildcard as the fallback).
- [ ] Verify upload → appears in picker → set as a partner logo → build shows it. Commit — `"Add media library and picker"`.

### Task 20: Inbox module

**Files:** `components/admin/modules/Inbox.tsx`

- [ ] Two-pane: list (filters: status, source; unread = `new` in `--color-live`), detail (all `fields` as a definition list, `created_at`, status buttons `Mark replied` / `Archive` / `Reopen`, notes textarea saved on blur, **Reply** = `mailto:` to the `email` field with subject `Re: your enquiry to ApneDoctors`). **Export CSV** of the current filter (client-side Blob download). Counts feed the sidebar badge.
- [ ] Verify with a row inserted through the `enquiry` function via `curl -X POST -d "source=contact&person=Test&email=t@x.in"`. Commit — `"Add the enquiries inbox"`.

### Task 21: Publish module

**Files:** `components/admin/modules/Publish.tsx`

- [ ] Top: pending changes list from `diffSnapshots` (grouped by route; each shows before → after, rich values truncated to 120 chars with expand). Buttons: **Preview** (calls `preview`, then polls `deployStatus("preview")` every 5 s up to 5 min, shows the URL when ready), **Publish** (note input; calls `publish`; polls `deployStatus("production", id)`; success toast "Live on apnedoctors.in"). History: last 20 publishes with status badge, note, author, time, **Revert** (confirm dialog: "This republishes the site exactly as it was at <time>. Drafts are not changed."). Disabled states while a publish is `building`.
- [ ] Verify against a mock: set `VERCEL_DEPLOY_HOOK_PROD` to a `https://httpbin.org/post` style echo in a local `supabase start` env; status polling falls back to `error` after 10 min without READY. Commit — `"Add publish, preview and revert"`.

### Task 22: SEO & redirects module; `vercel-config.mjs`

**Files:** `components/admin/modules/Seo.tsx`, `scripts/vercel-config.mjs`, `tests/vercel-config.test.ts`

- [ ] `Seo`: global title template, default description, OG image (picker) → `setSetting("seo", …)`; redirects table (source, destination, permanent switch) validated with `validateRedirects` on each change; robots extra-disallow list → `setSetting("robots", { disallow: string[] })` consumed by `app/robots.ts` through `setting()`.
- [ ] `scripts/vercel-config.mjs`: read `.content/snapshot.json`; merge `settings.redirects` after the hard-coded redirects (drafts never remove the committed ones); replace the CSP wildcard with the exact Supabase host when `NEXT_PUBLIC_SUPABASE_URL` is set; write `vercel.json`. Test: given a snapshot with one redirect, output contains both the committed `/login` redirect and the new one, in that order.
- [ ] Commit — `"Add SEO and redirects, generated into vercel.json at build"`.

### Task 23: Settings module + Overview

**Files:** `components/admin/modules/{Settings,Overview}.tsx`

- [ ] `Settings`: admins table (owner sees **Invite by email** → `invite`; remove with confirm; cannot remove self), **Change password** (`updateUser`), **Two-factor** (list factors, unenrol + re-enrol), **Announcement bar** (on/text/href → `setSetting("announcement", …)`), **Audit log** (filter actor/table, 50 per page, before/after JSON expandable).
- [ ] `Overview`: four stat tiles (pending changes, new enquiries, last publish + status, site health = `fetch("https://apnedoctors.in/", { method: "HEAD", mode: "no-cors" })` timing) and a "recent activity" list from `audit`. Tiles link into modules.
- [ ] Commit — `"Add Settings and Overview"`.

---

## Phase 6 — Public forms and thank-you page

### Task 24: Rewire `InquiryForm`, add `/thanks/`

**Files:** `components/page/InquiryForm.tsx`, `app/thanks/page.tsx`, `app/company/contact/page.tsx`, `app/hospitals/onboarding/page.tsx`, `app/doctors/join/page.tsx`, `app/company/careers/page.tsx`

- [ ] `InquiryForm` props become `{ fields, source: "contact"|"hospital-onboarding"|"doctor-join"|"careers", submitLabel, note }`. Markup:

```tsx
<form action={`${FUNCTIONS_URL}/enquiry`} method="post" onSubmit={onSubmit} noValidate>
  <input type="hidden" name="source" value={source} />
  <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999 }} />
  …fields…
</form>
```
`onSubmit`: if `FUNCTIONS_URL` is empty → `e.preventDefault()` and show "Enquiries are not switched on for this build." (never a silent no-op). Else validate required; `fetch(action, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(Object.fromEntries(data)) })`; on `ok` show the inline confirmation; on `429` show "Too many enquiries from this connection — try again in an hour"; on other failure show "Could not send. Email hello@apnedoctors.in." With JS disabled, the browser posts the form and lands on `/thanks/`.
- [ ] `app/thanks/page.tsx` (server, static): reads nothing at build; a small inline script-free page: title "Received." + line "We reply within one working day." The `?error=` variants are handled by two extra static paragraphs shown with CSS `:target`-free approach: render all three messages and pick with `<noscript>`-safe CSS using `body[data-q]`? Not possible statically — instead export three pages: `/thanks/`, `/thanks/rate/`, `/thanks/invalid/` and have the function redirect to those paths (`/thanks/rate/`, `/thanks/invalid/`) instead of a query string. Update `enquiry/index.ts` accordingly.
- [ ] Remove `to`/`subject` props and the mailto code; `npm run check` (guard 5) passes; the `note` copy on each page changes from "opens a mail draft" to "Sent to ApneDoctors. We reply within one working day." through `c()`.
- [ ] Commit — `"Post enquiries to the control room inbox; add thank-you pages"`.

---

## Phase 7 — E2E, deploy

### Task 25: Playwright E2E

**Files:** `playwright.config.ts`, `e2e/admin.spec.ts`, `e2e/forms.spec.ts`

- [ ] `playwright.config.ts`: `webServer: { command: "npm run preview", port: 4399 }`, `baseURL: "http://localhost:4399"`, projects `chromium` and `chromium-nojs` (`javaScriptEnabled: false`).
- [ ] `forms.spec.ts` (`chromium-nojs`): visit `/company/contact/`, fill required fields, submit → URL is `/thanks/` (functions URL pointed at a local stub server started in `globalSetup` on port 4398 that replies `303 /thanks/`). `chromium`: same flow shows the inline confirmation without navigation.
- [ ] `admin.spec.ts` (requires `.env.e2e` with a local `supabase start` project and a seeded owner with a known TOTP secret; skipped when absent): sign in → TOTP via `otplib`-generated code → Pages → change `home.hero.title` → Publish (hook stubbed) → run `npm run content:fetch && npx next build` → assert `out/index.html` contains the new title.
- [ ] Add `"e2e": "playwright test"` to scripts. Commit — `"Add end-to-end tests for forms and the admin flow"`.

### Task 26: Deploy

- [ ] Founder provides: Supabase URL/anon/service keys, two deploy hooks, Vercel token, admin email (spec §10). Apply the runbook in `supabase/README.md`.
- [ ] Vercel env: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (all environments); `SUPABASE_SERVICE_ROLE_KEY` (Production + Preview, **build only**); `CONTENT_SOURCE=draft` (Preview only). Create branch `preview` from `main` and push it.
- [ ] `git push`; `vercel --prod`; sign in at `https://apnedoctors.in/admin/`, enrol TOTP, change one string, Preview, Publish, confirm on the live site, Revert, confirm again.
- [ ] Record the outcome in the final report with the exact strings changed and the deployment ids.

---

## Self-review

**Spec coverage:** §1 content layer → Tasks 2–4; §1.3 manifest freshness → Task 10; §2 data model + RLS → Task 11 (+ `bump_rate_limit` in Task 12); §3 functions → Task 12; §4 public site (wrapping, forms, CSP, sitemap/robots, vercel.json generation) → Tasks 5–10, 13, 19, 22, 24; §5 admin (auth, MFA, modules, look) → Tasks 13–23; §6 env → Tasks 4, 13, 26; §7 error handling → enquiry redirects (12, 24), publish error row (12), inline errors (ui.tsx, 14); §8 testing → unit (2, 3, 4, 13, 16, 22), SQL (11 step 4), Deno (12), E2E (25), `npm run check` (10). §5's "static routes per module" is implemented as hash routes inside one exported page — one static page, same URLs otherwise; the spec is amended in Task 13's commit.

**Placeholders:** the collection defaults in Task 3 are described as "copied verbatim from the files named above" — that is the instruction (copy, don't rewrite); the sources are explicit. Task 7–9 apply the rule written out in full above Task 5.

**Type consistency:** `Snapshot`/`Manifest` (Task 2) are used by Tasks 4, 16, 21; `COLLECTIONS` (Task 3) by 5, 9, 18; `FUNCTIONS_URL` (Task 13) by 24; `Route`/`useRoute` (13) by 15; `api.ts` names (16) by 17–23; `validateRedirects` (3) by 22; enquiry redirect paths changed to `/thanks/rate/` and `/thanks/invalid/` in Task 24 — Task 12's function must use those paths (apply that in Task 24, noted there).
