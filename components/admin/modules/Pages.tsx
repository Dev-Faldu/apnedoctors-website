"use client";

/* Every page of the site, as a tree.

   Two things are true at once here: the list itself is static (it comes from
   lib/content/manifest.json, which is generated from the code and is the only
   honest answer to "what pages exist"), while the change counts come from the
   database. So the tree renders immediately and the counts arrive a moment
   later with a spinner of their own — blocking 30 routes on one query would
   make a keystroke-fast screen feel like a page load.

   Two rows are synthetic: `home` (the manifest attributes the front page's
   copy to "/" but has no routes entry for it, because app/page.tsx inherits
   the root layout's metadata) and `global` (the scanner's bucket for shared
   chrome and for components mounted on more than one route). */

import { useEffect, useMemo, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Route } from "@/lib/admin/router";
import { getDrafts } from "@/lib/admin/api";
import manifestJson from "@/lib/content/manifest.json";
import type { Manifest } from "@/lib/content/types";
import { Badge, Card, EmptyState, Eyebrow, HAIRLINE, INK, Input, Spinner } from "@/components/admin/ui";
import { PageEditor, routeIdOf } from "./PageEditor";

const manifest = manifestJson as unknown as Manifest;

export function Pages({
  id,
  go,
  sb,
}: {
  id?: string;
  go: (r: Route) => void;
  sb: SupabaseClient;
}) {
  if (id) return <PageEditor routeId={id} go={go} sb={sb} />;
  return <PageList go={go} sb={sb} />;
}

/* ------------------------------------------------------------- the index */

type Row = {
  id: string;
  /* null only for `global`, which is chrome rather than an address. */
  path: string | null;
  title: string;
  fields: number;
  keys: string[];
  haystack: string;
};

type TreeGroup = { key: string; label: string; rows: Row[] };

function buildRows(): Row[] {
  const fieldsBy = new Map<string, { count: number; keys: string[]; text: string[] }>();
  for (const f of manifest.fields) {
    const routeId = routeIdOf(f.route);
    const bucket = fieldsBy.get(routeId) ?? { count: 0, keys: [], text: [] };
    bucket.count += 1;
    bucket.keys.push(f.key);
    bucket.text.push(f.default);
    fieldsBy.set(routeId, bucket);
  }

  /* Section keys count as changeable rows too — a hidden section is an edit. */
  const sectionKeys = new Map<string, string[]>();
  for (const s of manifest.sections) {
    const routeId = routeIdOf(s.route);
    const list = sectionKeys.get(routeId) ?? [];
    list.push(s.key);
    sectionKeys.set(routeId, list);
  }

  const entries: { id: string; path: string | null; title: string }[] = [
    { id: "home", path: "/", title: "Home" },
    { id: "global", path: null, title: "Global chrome" },
    ...manifest.routes.map((r) => ({ id: routeIdOf(r.route), path: r.route, title: r.title })),
  ];

  return entries.map((e) => {
    const bucket = fieldsBy.get(e.id) ?? { count: 0, keys: [], text: [] };
    return {
      id: e.id,
      path: e.path,
      title: e.title,
      fields: bucket.count,
      keys: [...bucket.keys, ...(sectionKeys.get(e.id) ?? [])],
      /* The search box reaches into the copy itself: "which page says 'no
         certifications we do not hold'?" is the question an editor actually
         has, and it is unanswerable from route names. */
      haystack: [e.path ?? "global", e.title, ...bucket.keys, ...bucket.text].join("\n").toLowerCase(),
    };
  });
}

/* Grouped by the first path segment, so /platform and its eight children read
   as one block. Home and global lead, because they are the two rows most often
   wanted and neither belongs under a segment. */
function buildTree(rows: Row[]): TreeGroup[] {
  const groups = new Map<string, Row[]>();
  for (const r of rows) {
    if (r.id === "home" || r.id === "global") continue;
    const seg = (r.path ?? "").split("/")[1] || "root";
    const list = groups.get(seg) ?? [];
    list.push(r);
    groups.set(seg, list);
  }

  const out: TreeGroup[] = [];
  const home = rows.find((r) => r.id === "home");
  const global = rows.find((r) => r.id === "global");
  if (home) out.push({ key: "home", label: "Front page", rows: [home] });
  if (global) out.push({ key: "global", label: "Shared chrome", rows: [global] });

  for (const seg of [...groups.keys()].sort()) {
    out.push({
      key: seg,
      label: `/${seg}`,
      rows: (groups.get(seg) ?? []).sort((a, b) => (a.path ?? "").localeCompare(b.path ?? "")),
    });
  }
  return out;
}

/* Built once at module scope: the manifest cannot change while the tab is
   open, and 1,700 fields is not a per-render amount of work. */
const ALL_ROWS = buildRows();
const ALL_GROUPS = buildTree(ALL_ROWS);

function PageList({ go, sb }: { go: (r: Route) => void; sb: SupabaseClient }) {
  const [query, setQuery] = useState("");
  const [content, setContent] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setError(null);
    getDrafts(sb)
      .then((snap) => {
        if (alive) setContent(snap.content);
      })
      .catch((e: unknown) => {
        if (alive) setError(e instanceof Error ? e.message : String(e));
      });
    return () => {
      alive = false;
    };
  }, [sb]);

  const q = query.trim().toLowerCase();
  const groups = useMemo(() => {
    if (!q) return ALL_GROUPS;
    return ALL_GROUPS.map((g) => ({ ...g, rows: g.rows.filter((r) => r.haystack.includes(q)) })).filter(
      (g) => g.rows.length > 0,
    );
  }, [q]);

  const changedFor = (row: Row): number | null => {
    if (!content) return null;
    let n = 0;
    for (const k of row.keys) if (Object.prototype.hasOwnProperty.call(content, k)) n += 1;
    return n;
  };

  const totalChanged = content ? ALL_ROWS.reduce((sum, r) => sum + (changedFor(r) ?? 0), 0) : null;

  return (
    <div className="py-4">
      <Eyebrow>PAGES · FROM THE CONTENT MANIFEST</Eyebrow>

      <h1
        className="mt-5 text-[2rem] leading-none tracking-[-0.045em]"
        style={{ fontWeight: 300, color: INK.bright }}
      >
        Pages.
      </h1>

      <p className="mt-4 max-w-[58ch] text-[15px] leading-relaxed" style={{ color: INK.dim }}>
        {`${ALL_ROWS.length} routes, ${manifest.fields.length} editable fields. Every string on the site is here; nothing else is.`}
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
        <span className="min-w-[240px] flex-1">
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.currentTarget.value)}
            placeholder="Search a route, a title, or any line of copy"
            aria-label="Search pages"
            autoComplete="off"
          />
        </span>
        <span className="mono flex shrink-0 items-center gap-2.5 text-[11px]" style={{ color: INK.faint }}>
          {content === null && !error ? (
            <>
              <Spinner /> LOADING DRAFTS
            </>
          ) : totalChanged !== null ? (
            `${totalChanged} CHANGED FIELD${totalChanged === 1 ? "" : "S"}`
          ) : (
            "COUNTS UNAVAILABLE"
          )}
        </span>
      </div>

      {error ? (
        <p
          className="mono mt-4 rounded-[var(--radius-chip)] px-3.5 py-2.5 text-[11.5px]"
          style={{
            background: "rgba(180,83,9,0.12)",
            border: "1px solid rgba(180,83,9,0.35)",
            color: "#e0964f",
          }}
          role="alert"
        >
          {`COULD NOT READ DRAFTS · ${error} · THE ROUTE LIST BELOW IS STILL COMPLETE`}
        </p>
      ) : null}

      {groups.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="Nothing matches that."
            line="The search reads route paths, page titles and the default copy of every field."
          />
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-5">
          {groups.map((g) => (
            <div key={g.key}>
              <p className="label-sm" style={{ color: INK.ghost }}>
                {g.label}
              </p>
              <Card className="mt-2.5 overflow-hidden">
                {g.rows.map((r, i) => {
                  const changed = changedFor(r);
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => go({ module: "pages", id: r.id })}
                      className="flex w-full flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-3.5 text-left sm:px-5"
                      style={{
                        borderTop: i === 0 ? undefined : `1px solid ${HAIRLINE}`,
                        background: "transparent",
                        transition: "background 180ms ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "rgba(255,255,255,0.03)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "transparent";
                      }}
                    >
                      <span className="mono shrink-0 text-[11.5px]" style={{ color: "#4fc9dd" }}>
                        {r.path ?? "global"}
                      </span>
                      <span
                        className="min-w-0 flex-1 truncate text-[14.5px] tracking-[-0.02em]"
                        style={{ color: INK.body }}
                      >
                        {r.title}
                      </span>
                      <span className="mono shrink-0 text-[10.5px]" style={{ color: INK.ghost }}>
                        {`${r.fields} ${r.fields === 1 ? "FIELD" : "FIELDS"}`}
                      </span>
                      <span className="flex shrink-0 items-center">
                        {changed === null ? (
                          <span className="mono text-[10.5px]" style={{ color: INK.ghost }}>
                            —
                          </span>
                        ) : (
                          <Badge tone={changed ? "vital" : "neutral"}>
                            {changed ? `${changed} CHANGED` : "DEFAULT"}
                          </Badge>
                        )}
                      </span>
                    </button>
                  );
                })}
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
