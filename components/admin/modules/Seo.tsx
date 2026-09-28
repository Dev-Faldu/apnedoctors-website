"use client";

/* Task 22 — the SEO & redirects module: global metadata, a redirects table,
   and a robots disallow list. All three write to `settings` and are picked up
   at build time — global metadata and robots by app code, redirects by
   `scripts/vercel-config.mjs`, which folds `settings.redirects` into the
   generated `vercel.json` after the committed redirects.

   Three independent cards, each with its own local edit state and its own
   Save — a draft in one card is not lost if another card's save fails.
   Nothing here fails silently: every await ends in a toast or an inline
   error, the same discipline Publish.tsx and Media.tsx use. */

import { useCallback, useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Manifest, Snapshot } from "@/lib/content/types";
import rawManifest from "@/lib/content/manifest.json";
import committedVercelConfig from "@/vercel.json";
import { RedirectSchema, SettingsSchema, validateRedirects, type Redirect } from "@/lib/content/schemas";
import { getDrafts, setSetting } from "@/lib/admin/api";
import { MediaPicker } from "@/components/admin/MediaPicker";
import {
  Button,
  Card,
  EmptyState,
  Eyebrow,
  Field,
  HAIRLINE,
  HAIRLINE_SOFT,
  INK,
  Input,
  Spinner,
  Switch,
  Textarea,
  useToast,
} from "@/components/admin/ui";

const manifest = rawManifest as Manifest;

/* The redirects `scripts/vercel-config.mjs` never removes or reorders —
   read straight from the committed file (allowed to read, never to edit)
   so this list can't drift from what actually ships. */
type CommittedVercelConfig = { redirects?: { source: string; destination: string; permanent: boolean }[] };
const COMMITTED_REDIRECT_SOURCES = (
  (committedVercelConfig as CommittedVercelConfig).redirects ?? []
).map((r) => r.source);

/* The two paths app/robots.ts already disallows by default — restated here
   only as a note to the editor, not read from that file (it's off limits to
   import from a client module). Keep this in sync by hand if robots.ts changes. */
const COMMITTED_ROBOTS_DISALLOW = ["/access/", "/offline/"];

function errMessage(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

function ErrorLine({ message }: { message: string }) {
  return (
    <p className="mono mt-3 text-[12px]" style={{ color: "#e0964f" }}>
      {message}
    </p>
  );
}

/* --------------------------------------------------------------- parsing */

type SeoSettings = { titleTemplate: string; defaultDescription: string; ogImage: string };
type RobotsSettings = { disallow: string[] };

function parseSeo(raw: unknown): SeoSettings {
  const parsed = SettingsSchema.shape.seo.safeParse(raw);
  if (parsed.success && parsed.data) return parsed.data;
  return { titleTemplate: "", defaultDescription: "", ogImage: "" };
}

function parseRedirects(raw: unknown): Redirect[] {
  const parsed = RedirectSchema.array().safeParse(raw);
  return parsed.success ? parsed.data : [];
}

function parseRobots(raw: unknown): string[] {
  if (raw && typeof raw === "object" && Array.isArray((raw as { disallow?: unknown }).disallow)) {
    return (raw as { disallow: unknown[] }).disallow.filter((x): x is string => typeof x === "string");
  }
  return [];
}

/* ------------------------------------------------------------------- main */

export function Seo({ sb }: { sb: SupabaseClient }) {
  const [drafts, setDrafts] = useState<Snapshot | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      setDrafts(await getDrafts(sb));
    } catch (e) {
      setLoadError(errMessage(e));
    }
  }, [sb]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="py-4">
      <Eyebrow>SEO & REDIRECTS</Eyebrow>
      <h1 className="mt-5 text-[2rem] leading-none tracking-[-0.045em]" style={{ fontWeight: 300, color: INK.bright }}>
        Search, sharing, and old links.
      </h1>
      <p className="mt-4 max-w-[60ch] text-[15px] leading-relaxed" style={{ color: INK.dim }}>
        Global defaults for title, description and share image; redirects for paths that moved;
        extra rules for what search engines should skip. Each card saves on its own.
      </p>

      {loadError ? (
        <p className="mono mt-6 text-[12px]" style={{ color: "#e0964f" }}>
          {loadError}
        </p>
      ) : null}

      {drafts === null ? (
        <div className="mt-8 flex items-center gap-3 py-10" style={{ color: INK.faint }}>
          <Spinner /> Loading settings…
        </div>
      ) : (
        <>
          <GlobalMetadataCard sb={sb} initial={parseSeo(drafts.settings.seo)} />
          <RedirectsCard sb={sb} initial={parseRedirects(drafts.settings.redirects)} />
          <RobotsCard sb={sb} initial={parseRobots(drafts.settings.robots)} />
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------- global metadata */

function GlobalMetadataCard({ sb, initial }: { sb: SupabaseClient; initial: SeoSettings }) {
  const toast = useToast();
  const [values, setValues] = useState<SeoSettings>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      await setSetting(sb, "seo", values);
      toast("Saved global metadata.");
    } catch (e) {
      setError(errMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="mt-8 px-6 py-6">
      <p className="label" style={{ color: INK.fainter }}>
        GLOBAL METADATA
      </p>
      <p className="mt-3 max-w-[64ch] text-[13.5px] leading-relaxed" style={{ color: INK.faint }}>
        Applies to every page that doesn&apos;t set its own title, description or share image.
        Per-page overrides live in Pages — open a route there to replace any of these three fields
        for just that page.
      </p>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Field label="Title template" hint={`Use %s for the page's own title, e.g. "%s · ApneDoctors".`}>
          <Input
            value={values.titleTemplate}
            onChange={(e) => setValues((v) => ({ ...v, titleTemplate: e.currentTarget.value }))}
            placeholder="%s · ApneDoctors"
            disabled={saving}
          />
        </Field>
        <Field label="OG image" hint="A URL — pick an existing upload or paste one in.">
          <div className="flex gap-2">
            <Input
              value={values.ogImage}
              onChange={(e) => setValues((v) => ({ ...v, ogImage: e.currentTarget.value }))}
              placeholder="https://…"
              disabled={saving}
            />
            <Button variant="ghost" onClick={() => setPickerOpen(true)} disabled={saving}>
              Choose
            </Button>
          </div>
        </Field>
      </div>

      <div className="mt-5">
        <Field label="Default description">
          <Textarea
            value={values.defaultDescription}
            onChange={(e) => setValues((v) => ({ ...v, defaultDescription: e.currentTarget.value }))}
            disabled={saving}
            style={{ minHeight: 80 }}
          />
        </Field>
      </div>

      {error ? <ErrorLine message={error} /> : null}

      <div className="mt-5">
        <Button variant="primary" disabled={saving} onClick={() => void handleSave()}>
          {saving ? (
            <>
              <Spinner /> Saving…
            </>
          ) : (
            "Save"
          )}
        </Button>
      </div>

      <RouteOverview />

      <MediaPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={(url) => setValues((v) => ({ ...v, ogImage: url }))}
      />
    </Card>
  );
}

function RouteOverview() {
  return (
    <div className="mt-6 pt-5" style={{ borderTop: `1px solid ${HAIRLINE}` }}>
      <p className="label-sm" style={{ color: INK.ghost }}>
        {`PER-ROUTE METADATA · ${manifest.routes.length} ROUTES · READ-ONLY`}
      </p>
      <div
        className="mt-3 max-h-[220px] overflow-y-auto rounded-[var(--radius-chip)]"
        style={{ border: `1px solid ${HAIRLINE}` }}
      >
        {manifest.routes.map((r, i) => (
          <div
            key={r.route}
            className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-3.5 py-2.5"
            style={{ borderTop: i === 0 ? undefined : `1px solid ${HAIRLINE_SOFT}` }}
          >
            <span className="mono shrink-0 text-[11px]" style={{ color: "#4fc9dd" }}>
              {r.route}
            </span>
            <span className="min-w-0 flex-1 truncate text-[13px]" style={{ color: INK.soft }}>
              {r.title}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-2.5 text-[12px] leading-relaxed" style={{ color: INK.faint }}>
        To change one page&apos;s own title, description or share image, open it in Pages instead —
        this list is just an overview of what exists.
      </p>
    </div>
  );
}

/* --------------------------------------------------------------- redirects */

function emptyRedirect(): Redirect {
  return { source: "", destination: "", permanent: true };
}

function problemsForRow(problems: string[], row: Redirect): string[] {
  return problems.filter(
    (p) =>
      p.includes(`"${row.source}"`) ||
      p.startsWith(`${row.source} ->`) ||
      p.startsWith(`${row.source} chains`),
  );
}

function RedirectsCard({ sb, initial }: { sb: SupabaseClient; initial: Redirect[] }) {
  const toast = useToast();
  const [rows, setRows] = useState<Redirect[]>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const problems = validateRedirects(rows);

  function updateRow(i: number, patch: Partial<Redirect>) {
    setRows((rs) => rs.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  }
  function removeRow(i: number) {
    setRows((rs) => rs.filter((_, idx) => idx !== i));
  }
  function addRow() {
    setRows((rs) => [...rs, emptyRedirect()]);
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      await setSetting(sb, "redirects", rows);
      toast("Saved redirects.");
    } catch (e) {
      setError(errMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="mt-6 px-6 py-6">
      <p className="label" style={{ color: INK.fainter }}>
        REDIRECTS
      </p>
      <p className="mt-3 max-w-[64ch] text-[13.5px] leading-relaxed" style={{ color: INK.faint }}>
        {`The redirects committed in vercel.json (${COMMITTED_REDIRECT_SOURCES.join(", ")}) always apply first, in that order, and can't be removed here. Anything added below is appended after them the next time the site builds — never in place of them.`}
      </p>

      <div className="mt-5 flex flex-col gap-3">
        {rows.length === 0 ? (
          <EmptyState
            title="No draft redirects."
            line="Add one below — it's appended after the committed redirects at build."
          />
        ) : (
          <>
            <div className="hidden gap-3 px-1 sm:grid" style={{ gridTemplateColumns: "1fr 1fr auto auto" }}>
              <span className="label-sm" style={{ color: INK.ghost }}>
                SOURCE
              </span>
              <span className="label-sm" style={{ color: INK.ghost }}>
                DESTINATION
              </span>
              <span className="label-sm" style={{ color: INK.ghost }}>
                PERMANENT
              </span>
              <span />
            </div>
            {rows.map((row, i) => {
              const rowProblems = problemsForRow(problems, row);
              return (
                <div
                  key={i}
                  className="rounded-[var(--radius-chip)] px-3.5 py-3"
                  style={{ border: `1px solid ${rowProblems.length ? "rgba(180,83,9,0.4)" : HAIRLINE}` }}
                >
                  <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-center">
                    <Input
                      value={row.source}
                      onChange={(e) => updateRow(i, { source: e.currentTarget.value })}
                      placeholder="/old-path"
                      disabled={saving}
                    />
                    <Input
                      value={row.destination}
                      onChange={(e) => updateRow(i, { destination: e.currentTarget.value })}
                      placeholder="/new-path"
                      disabled={saving}
                    />
                    <Switch on={row.permanent} onChange={(on) => updateRow(i, { permanent: on })} label="301" />
                    <Button variant="ghost" onClick={() => removeRow(i)} disabled={saving}>
                      Remove
                    </Button>
                  </div>
                  {rowProblems.length ? (
                    <p className="mono mt-2 text-[11px]" style={{ color: "#e0964f" }}>
                      {rowProblems.join(" · ")}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </>
        )}
      </div>

      <div className="mt-4">
        <Button variant="ghost" onClick={addRow} disabled={saving}>
          Add redirect
        </Button>
      </div>

      {error ? <ErrorLine message={error} /> : null}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button variant="primary" disabled={saving || problems.length > 0} onClick={() => void handleSave()}>
          {saving ? (
            <>
              <Spinner /> Saving…
            </>
          ) : (
            "Save redirects"
          )}
        </Button>
        {problems.length > 0 ? (
          <span className="mono text-[11.5px]" style={{ color: "#e0964f" }}>
            {`${problems.length} problem${problems.length === 1 ? "" : "s"} — fix before saving`}
          </span>
        ) : null}
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ robots */

function RobotsCard({ sb, initial }: { sb: SupabaseClient; initial: string[] }) {
  const toast = useToast();
  const [chips, setChips] = useState<string[]>(initial);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function addChip() {
    const v = draft.trim();
    if (!v) return;
    if (!chips.includes(v)) setChips((c) => [...c, v]);
    setDraft("");
  }
  function removeChip(v: string) {
    setChips((c) => c.filter((x) => x !== v));
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    const value: RobotsSettings = { disallow: chips };
    try {
      await setSetting(sb, "robots", value);
      toast("Saved robots rules.");
    } catch (e) {
      setError(errMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="mt-6 px-6 py-6">
      <p className="label" style={{ color: INK.fainter }}>
        ROBOTS
      </p>
      <p className="mt-3 max-w-[64ch] text-[13.5px] leading-relaxed" style={{ color: INK.faint }}>
        {`Extra paths to keep out of search results, on top of the committed defaults. ${COMMITTED_ROBOTS_DISALLOW.join(" and ")} are already disallowed and don't need to be added here.`}
      </p>
      <p className="mt-2 max-w-[64ch] text-[13.5px] leading-relaxed" style={{ color: INK.faint }}>
        /admin is deliberately not listed, here or in the committed file — publishing a
        Disallow: /admin rule would advertise the path to anyone who reads robots.txt. It stays out
        of search results by never being linked or indexed, not by being named.
      </p>

      <div className="mt-5">
        <Field label="Add a path">
          <div className="flex gap-2">
            <Input
              value={draft}
              onChange={(e) => setDraft(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addChip();
                }
              }}
              placeholder="/some-path/"
              disabled={saving}
            />
            <Button variant="ghost" onClick={addChip} disabled={saving}>
              Add
            </Button>
          </div>
        </Field>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {chips.length === 0 ? (
          <p className="text-[13px]" style={{ color: INK.faint }}>
            No extra paths disallowed.
          </p>
        ) : (
          chips.map((c) => (
            <span
              key={c}
              className="mono inline-flex items-center gap-2 rounded-[var(--radius-chip)] px-3 py-1.5 text-[12px]"
              style={{ background: "rgba(255,255,255,0.06)", color: INK.soft, border: `1px solid ${HAIRLINE}` }}
            >
              {c}
              <button
                type="button"
                onClick={() => removeChip(c)}
                aria-label={`Remove ${c}`}
                disabled={saving}
                style={{ color: INK.faint }}
              >
                ✕
              </button>
            </span>
          ))
        )}
      </div>

      {error ? <ErrorLine message={error} /> : null}

      <div className="mt-5">
        <Button variant="primary" disabled={saving} onClick={() => void handleSave()}>
          {saving ? (
            <>
              <Spinner /> Saving…
            </>
          ) : (
            "Save robots rules"
          )}
        </Button>
      </div>
    </Card>
  );
}
