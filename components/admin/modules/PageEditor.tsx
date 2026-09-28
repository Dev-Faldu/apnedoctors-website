"use client";

/* One page of the site, opened for editing.

   Shape of the screen, top to bottom: where you are (route, live link), what
   search engines see (metadata), then one card per section in the order the
   page renders them, each with its visibility switch and its fields. Fields
   the scanner could not attribute to a section land in a final "Other" card
   rather than being dropped — the manifest is the source of truth and nothing
   in it may be invisible here.

   Drafts, not the live site: every write lands in `content` / `settings` and is
   only seen by visitors after a publish. Saves happen on blur, optimistically,
   and roll back with a toast if the server refuses. While a write is in flight
   a `beforeunload` guard holds the tab.

   The route id is the URL path folded into a key: "/" -> home, "/platform/os"
   -> platform.os, "/patients/qr-check-in" -> patients.qr_check_in, and the
   scanner's own "global" bucket -> global. */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Route } from "@/lib/admin/router";
import { getDrafts, setContent, setSetting } from "@/lib/admin/api";
import manifestJson from "@/lib/content/manifest.json";
import type { Manifest, ManifestField, ManifestSection } from "@/lib/content/types";
import { MediaPicker } from "@/components/admin/MediaPicker";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Eyebrow,
  HAIRLINE,
  INK,
  Input,
  Spinner,
  Switch,
  Textarea,
  useToast,
} from "@/components/admin/ui";
import { FieldRow, fieldLabel, humanize, useFieldEditor } from "@/components/admin/fields/FieldRow";
import { TextField } from "@/components/admin/fields/TextField";
import { RichField } from "@/components/admin/fields/RichField";
import { UrlField } from "@/components/admin/fields/UrlField";

const manifest = manifestJson as unknown as Manifest;

export const SITE_ORIGIN = "https://apnedoctors.in";

/* ------------------------------------------------------------- route ids */

export function routeIdOf(route: string): string {
  if (route === "global") return "global";
  if (route === "/") return "home";
  return route.replace(/^\//, "").replace(/\//g, ".").replace(/-/g, "_");
}

/* The URL path behind an id, or null for the chrome bucket, which is not a
   page and has no address. */
export function routePathOf(id: string): string | null {
  if (id === "global") return null;
  if (id === "home") return "/";
  const hit = manifest.routes.find((r) => routeIdOf(r.route) === id);
  return hit ? hit.route : null;
}

export function routeTitleOf(id: string): string {
  if (id === "global") return "Global chrome";
  if (id === "home") return "Home";
  return manifest.routes.find((r) => routeIdOf(r.route) === id)?.title ?? id;
}

export function fieldsOfRoute(id: string): ManifestField[] {
  return manifest.fields.filter((f) => routeIdOf(f.route) === id);
}

export function sectionsOfRoute(id: string): ManifestSection[] {
  return manifest.sections.filter((s) => routeIdOf(s.route) === id);
}

/* -------------------------------------------------------------- plumbing */

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/* `undefined` means "remove the row", which is how this whole surface spells
   "use the code default". */
function withKey<T>(rec: Record<string, T>, key: string, value: T | undefined): Record<string, T> {
  const next = { ...rec };
  if (value === undefined) delete next[key];
  else next[key] = value;
  return next;
}

function messageOf(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

function asString(v: unknown): string | null {
  return typeof v === "string" ? v : null;
}

/* ------------------------------------------------------------ PageEditor */

export function PageEditor({
  routeId,
  go,
  sb,
}: {
  routeId: string;
  go: (r: Route) => void;
  sb: SupabaseClient;
}) {
  const toast = useToast();

  const [content, setContentState] = useState<Record<string, unknown> | null>(null);
  const [settings, setSettingsState] = useState<Record<string, unknown> | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [inflight, setInflight] = useState(0);

  /* Refs shadow the state so a save handler always reads the latest snapshot
     without every field re-subscribing to it. */
  const contentRef = useRef<Record<string, unknown>>({});
  const settingsRef = useRef<Record<string, unknown>>({});
  contentRef.current = content ?? {};
  settingsRef.current = settings ?? {};

  useEffect(() => {
    let alive = true;
    setLoadError(null);
    getDrafts(sb)
      .then((snap) => {
        if (!alive) return;
        setContentState(snap.content);
        setSettingsState(snap.settings);
      })
      .catch((e: unknown) => {
        if (alive) setLoadError(messageOf(e));
      });
    return () => {
      alive = false;
    };
  }, [sb]);

  /* A tab closed mid-save is the one case where the browser must interrupt:
     the row has not landed yet and there is nothing here to retry it. */
  useEffect(() => {
    if (inflight === 0) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [inflight]);

  const commitContent = useCallback(
    async (key: string, value: string | boolean | null) => {
      const had = Object.prototype.hasOwnProperty.call(contentRef.current, key);
      const previous = contentRef.current[key];
      setContentState((prev) => withKey(prev ?? {}, key, value === null ? undefined : value));
      setInflight((n) => n + 1);
      try {
        await setContent(sb, key, value);
      } catch (e: unknown) {
        setContentState((prev) => withKey(prev ?? {}, key, had ? previous : undefined));
        toast(`${key}: ${messageOf(e)}`, "error");
        throw e;
      } finally {
        setInflight((n) => n - 1);
      }
    },
    [sb, toast],
  );

  const commitSetting = useCallback(
    async (key: string, value: unknown | null) => {
      const had = Object.prototype.hasOwnProperty.call(settingsRef.current, key);
      const previous = settingsRef.current[key];
      setSettingsState((prev) => withKey(prev ?? {}, key, value === null ? undefined : value));
      setInflight((n) => n + 1);
      try {
        await setSetting(sb, key, value);
      } catch (e: unknown) {
        setSettingsState((prev) => withKey(prev ?? {}, key, had ? previous : undefined));
        toast(`${key}: ${messageOf(e)}`, "error");
        throw e;
      } finally {
        setInflight((n) => n - 1);
      }
    },
    [sb, toast],
  );

  const path = routePathOf(routeId);
  const title = routeTitleOf(routeId);

  /* Read the metadata object through the ref, not through render state: two
     boxes blurred in quick succession would otherwise both merge onto the same
     stale object and the first edit would vanish. */
  const readMeta = useCallback((): Record<string, unknown> => {
    const v = path === null ? undefined : settingsRef.current[`meta.${path}`];
    return isRecord(v) ? v : {};
  }, [path]);

  const fields = useMemo(() => fieldsOfRoute(routeId), [routeId]);
  const sections = useMemo(() => sectionsOfRoute(routeId), [routeId]);
  const groups = useMemo(() => groupFields(fields, sections), [fields, sections]);
  const known = path !== null || routeId === "global";

  if (!known) {
    return (
      <div className="py-4">
        <Eyebrow>PAGES</Eyebrow>
        <div className="mt-6">
          <EmptyState
            title="No such page."
            line={`Nothing in the content manifest answers to “${routeId}”. It may have been renamed since this link was made.`}
          />
        </div>
        <div className="mt-6">
          <Button variant="ghost" onClick={() => go({ module: "pages" })}>
            All pages
          </Button>
        </div>
      </div>
    );
  }

  const changedCount = countChanged(content ?? {}, fields, sections);

  return (
    <div className="py-4">
      {/* ---------------------------------------------------------- header */}
      <Eyebrow>{routeId === "global" ? "PAGES · SHARED CHROME" : "PAGES · ONE ROUTE"}</Eyebrow>

      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1
            className="text-[2rem] leading-none tracking-[-0.045em]"
            style={{ fontWeight: 300, color: INK.bright }}
          >
            {title}.
          </h1>
          <p className="mono mt-3 break-all text-[11.5px]" style={{ color: INK.faint }}>
            {path ? (
              <a
                href={`${SITE_ORIGIN}${path}`}
                target="_blank"
                rel="noreferrer"
                style={{ color: "#4fc9dd", textDecoration: "underline", textUnderlineOffset: 3 }}
              >
                {`${SITE_ORIGIN}${path}`}
              </a>
            ) : (
              "HEADER · FOOTER · ANNOUNCEMENT · SHARED COMPONENTS"
            )}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {inflight > 0 ? <Spinner /> : null}
          <Badge tone={changedCount ? "vital" : "neutral"}>
            {changedCount ? `${changedCount} CHANGED` : "ALL DEFAULT"}
          </Badge>
          <Button variant="ghost" onClick={() => go({ module: "pages" })}>
            All pages
          </Button>
        </div>
      </div>

      <p className="mt-4 max-w-[62ch] text-[13.5px] leading-relaxed" style={{ color: INK.dim }}>
        Edits save as drafts the moment a box loses focus. The live page above still shows the last
        publish — use <span style={{ color: INK.soft }}>Publish → Preview drafts</span> to see these
        changes on a real build before they go out.
      </p>

      {loadError ? (
        <p
          className="mono mt-6 rounded-[var(--radius-chip)] px-3.5 py-2.5 text-[11.5px]"
          style={{
            background: "rgba(180,83,9,0.12)",
            border: "1px solid rgba(180,83,9,0.35)",
            color: "#e0964f",
          }}
          role="alert"
        >
          {`COULD NOT LOAD DRAFTS · ${loadError}`}
        </p>
      ) : null}

      {content === null ? (
        <p className="mono mt-8 flex items-center gap-2.5 text-[11.5px]" style={{ color: INK.faint }}>
          {loadError ? (
            "NOTHING LOADED"
          ) : (
            <>
              <Spinner /> LOADING DRAFTS
            </>
          )}
        </p>
      ) : (
        <div className="mt-8 flex flex-col gap-5">
          {path ? (
            <MetadataCard
              path={path}
              fallback={metaFallback(routeId)}
              value={settings?.[`meta.${path}`]}
              read={readMeta}
              commit={commitSetting}
            />
          ) : null}

          {groups.length === 0 ? (
            <EmptyState title="No editable text on this page." line="Every string here is structural." />
          ) : null}

          {groups.map((g) => (
            <SectionCard key={g.key} group={g} content={content} commitContent={commitContent} />
          ))}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------- grouping */

type Group = {
  key: string;
  label: string;
  /* null for the synthetic "Other" bucket: it has no section row, so no
     switch — it cannot be turned off. */
  section: ManifestSection | null;
  fields: ManifestField[];
};

function groupFields(fields: ManifestField[], sections: ManifestSection[]): Group[] {
  const buckets = new Map<string, ManifestField[]>();
  for (const s of sections) buckets.set(s.key, []);
  const other: ManifestField[] = [];

  /* Longest prefix wins, so a nested section ever added to the scanner takes
     its own fields rather than leaking into its parent. */
  const byLength = [...sections].sort((a, b) => b.key.length - a.key.length);
  for (const f of fields) {
    const owner = byLength.find((s) => f.key.startsWith(`${s.key}.`));
    if (owner) buckets.get(owner.key)!.push(f);
    else other.push(f);
  }

  const groups: Group[] = sections.map((s) => ({
    key: s.key,
    label: sectionLabel(s.key),
    section: s,
    fields: buckets.get(s.key) ?? [],
  }));
  if (other.length) groups.push({ key: "__other", label: "Other", section: null, fields: other });
  return groups;
}

/* "home.hero" -> "Hero"; "global.announcement" -> "Announcement". */
function sectionLabel(key: string): string {
  const parts = key.split(".");
  return humanize(parts.slice(1).join(" ") || parts[0]);
}

function countChanged(
  content: Record<string, unknown>,
  fields: ManifestField[],
  sections: ManifestSection[],
): number {
  const has = (k: string) => Object.prototype.hasOwnProperty.call(content, k);
  return fields.filter((f) => has(f.key)).length + sections.filter((s) => has(s.key)).length;
}

function metaFallback(routeId: string): { title: string; description: string } {
  const hit = manifest.routes.find((r) => routeIdOf(r.route) === routeId);
  return { title: hit?.title ?? "", description: hit?.description ?? "" };
}

/* ----------------------------------------------------------- SectionCard */

function SectionCard({
  group,
  content,
  commitContent,
}: {
  group: Group;
  content: Record<string, unknown>;
  commitContent: (key: string, value: string | boolean | null) => Promise<void>;
}) {
  const sectionKey = group.section?.key;
  /* Absent row = visible: the default is `true` in lib/content, so "on" is
     expressed by deleting the override rather than storing `true`. */
  const visible = sectionKey ? content[sectionKey] !== false : true;
  const [switching, setSwitching] = useState(false);

  async function toggle(on: boolean) {
    if (!sectionKey) return;
    setSwitching(true);
    try {
      await commitContent(sectionKey, on ? null : false);
    } catch {
      /* commitContent rolled back and toasted */
    } finally {
      setSwitching(false);
    }
  }

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-4 sm:px-5">
        <div className="min-w-0">
          <h2 className="text-[17px] tracking-[-0.03em]" style={{ fontWeight: 400, color: INK.bright }}>
            {group.label}
          </h2>
          <p className="mono mt-1 truncate text-[10.5px]" style={{ color: INK.ghost }}>
            {group.section ? group.key : "NOT PART OF A SWITCHABLE SECTION"}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="mono text-[10.5px]" style={{ color: INK.ghost }}>
            {`${group.fields.length} ${group.fields.length === 1 ? "FIELD" : "FIELDS"}`}
          </span>
          {switching ? <Spinner size={12} /> : null}
          {group.section ? (
            <Switch on={visible} onChange={toggle} label={visible ? "Shown" : "Hidden"} />
          ) : null}
        </div>
      </div>

      {group.section && !visible ? (
        <p
          className="mono px-4 py-2.5 text-[10.5px] sm:px-5"
          style={{
            background: "rgba(180,83,9,0.10)",
            color: "#e0964f",
            borderTop: `1px solid ${HAIRLINE}`,
          }}
        >
          HIDDEN ON THE LIVE PAGE AFTER THE NEXT PUBLISH
        </p>
      ) : null}

      <div style={{ opacity: visible ? 1 : 0.55 }}>
        {group.fields.length === 0 ? (
          <p
            className="px-4 py-4 text-[13.5px] sm:px-5"
            style={{ borderTop: `1px solid ${HAIRLINE}`, color: INK.faint }}
          >
            No editable text in this section — it is built from a collection or from structure.
          </p>
        ) : (
          group.fields.map((f) => (
            <ContentField key={f.key} field={f} content={content} commitContent={commitContent} />
          ))
        )}
      </div>
    </Card>
  );
}

function ContentField({
  field,
  content,
  commitContent,
}: {
  field: ManifestField;
  content: Record<string, unknown>;
  commitContent: (key: string, value: string | boolean | null) => Promise<void>;
}) {
  const raw = content[field.key];
  const value = typeof raw === "string" ? raw : null;
  const commit = useCallback(
    (next: string | null) => commitContent(field.key, next),
    [commitContent, field.key],
  );

  if (field.type === "rich") return <RichField field={field} value={value} commit={commit} />;
  if (field.type === "url") return <UrlField field={field} value={value} commit={commit} />;
  return <TextField field={field} value={value} commit={commit} />;
}

/* ---------------------------------------------------------- MetadataCard */

function MetadataCard({
  path,
  fallback,
  value,
  read,
  commit,
}: {
  path: string;
  fallback: { title: string; description: string };
  value: unknown;
  read: () => Record<string, unknown>;
  commit: (key: string, value: unknown | null) => Promise<void>;
}) {
  const key = `meta.${path}`;
  const current = isRecord(value) ? value : {};
  const [picking, setPicking] = useState(false);
  const [busy, setBusy] = useState(false);

  /* One settings row holds all four, so every control writes the whole object:
     read what is there now, apply the change, drop the keys that are back at
     their default, and delete the row when nothing is left. */
  const patch = useCallback(
    async (fields: Record<string, string | boolean | null>) => {
      const next: Record<string, unknown> = { ...read() };
      for (const [k, v] of Object.entries(fields)) {
        if (v === null || v === "" || v === false) delete next[k];
        else next[k] = v;
      }
      await commit(key, Object.keys(next).length ? next : null);
    },
    [commit, key, read],
  );

  const titleEditor = useFieldEditor(asString(current.title), (v) => patch({ title: v }));
  const descEditor = useFieldEditor(asString(current.description), (v) => patch({ description: v }));
  const ogEditor = useFieldEditor(asString(current.ogImage), (v) => patch({ ogImage: v }));
  const noindex = current.noindex === true;
  const overridden = Object.keys(current).length > 0;

  async function toggleNoindex(on: boolean) {
    setBusy(true);
    try {
      await patch({ noindex: on });
    } catch {
      /* rolled back and toasted upstream */
    } finally {
      setBusy(false);
    }
  }

  async function pick(url: string) {
    setPicking(false);
    setBusy(true);
    try {
      await patch({ ogImage: url });
    } catch {
      /* rolled back and toasted upstream */
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-4 sm:px-5">
        <div className="min-w-0">
          <h2 className="text-[17px] tracking-[-0.03em]" style={{ fontWeight: 400, color: INK.bright }}>
            Metadata
          </h2>
          <p className="mono mt-1 truncate text-[10.5px]" style={{ color: INK.ghost }}>
            {key}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {busy ? <Spinner size={12} /> : null}
          <Badge tone={overridden ? "vital" : "neutral"}>{overridden ? "CHANGED" : "DEFAULT"}</Badge>
        </div>
      </div>

      <FieldRow
        fieldKey={`${key}.title`}
        changed={asString(current.title) !== null}
        saving={titleEditor.saving}
        onReset={titleEditor.reset}
        hint="The page title, before the site-name template is applied."
      >
        <Input
          id={`f-${key}.title`}
          type="text"
          value={titleEditor.draft}
          placeholder={fallback.title}
          onChange={(e) => titleEditor.setDraft(e.currentTarget.value)}
          onBlur={titleEditor.flush}
          autoComplete="off"
        />
      </FieldRow>

      <FieldRow
        fieldKey={`${key}.description`}
        changed={asString(current.description) !== null}
        saving={descEditor.saving}
        onReset={descEditor.reset}
        hint="One or two sentences. This is the line a search result shows."
      >
        <Textarea
          id={`f-${key}.description`}
          value={descEditor.draft}
          placeholder={fallback.description}
          onChange={(e) => descEditor.setDraft(e.currentTarget.value)}
          onBlur={descEditor.flush}
          rows={3}
          style={{ minHeight: 84 }}
        />
      </FieldRow>

      <FieldRow
        fieldKey={`${key}.ogImage`}
        changed={asString(current.ogImage) !== null}
        saving={ogEditor.saving}
        onReset={ogEditor.reset}
        hint="1200 × 630 works best. Left empty, the page uses the site-wide card from SEO."
      >
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <span className="min-w-0 flex-1">
            <Input
              id={`f-${key}.ogImage`}
              type="text"
              inputMode="url"
              value={ogEditor.draft}
              placeholder="https://…"
              onChange={(e) => ogEditor.setDraft(e.currentTarget.value)}
              onBlur={ogEditor.flush}
              autoComplete="off"
              spellCheck={false}
            />
          </span>
          <span className="shrink-0">
            <Button variant="ghost" onClick={() => setPicking(true)}>
              Choose image
            </Button>
          </span>
        </div>
        {ogEditor.draft ? (
          /* The real file, at a size where a wrong one is obvious. */
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={ogEditor.draft}
            alt=""
            className="mt-2.5 rounded-[var(--radius-chip)]"
            style={{ maxWidth: 260, width: "100%", border: `1px solid ${HAIRLINE}` }}
          />
        ) : null}
      </FieldRow>

      <div
        className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-4 sm:px-5"
        style={{ borderTop: `1px solid ${HAIRLINE}` }}
      >
        <div className="min-w-0">
          <p className="label-sm" style={{ color: INK.soft }}>
            {fieldLabel("noindex")}
          </p>
          <p className="mt-1.5 max-w-[46ch] text-[12.5px] leading-snug" style={{ color: INK.faint }}>
            Asks search engines to leave this page out. It stays public and reachable — this is not
            access control.
          </p>
        </div>
        <Switch on={noindex} onChange={toggleNoindex} label={noindex ? "No index" : "Indexed"} />
      </div>

      <MediaPicker open={picking} onClose={() => setPicking(false)} onPick={pick} />
    </Card>
  );
}
