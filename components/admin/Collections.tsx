"use client";

/* Task 18 — Collections module entry point.

   `id` absent renders the list of every entry in COLLECTIONS (the source of
   truth in lib/content/schemas.ts); `id` present hands off to
   CollectionEditor. The list's only own job is the CHANGED pill, read once
   from getDrafts().collections — presence of the key means a draft row
   exists for that name, regardless of whether its contents happen to match
   the defaults. */

import { useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { COLLECTIONS, type CollectionName } from "@/lib/content/schemas";
import { getDrafts } from "@/lib/admin/api";
import type { Route } from "@/lib/admin/router";
import { CollectionEditor } from "./CollectionEditor";
import { Badge, Eyebrow, HAIRLINE, INK, Spinner, useToast } from "./ui";

const NAMES = Object.keys(COLLECTIONS) as CollectionName[];

export function Collections({ id, go, sb }: { id?: string; go: (r: Route) => void; sb: SupabaseClient }) {
  if (id) return <CollectionEditor name={id} sb={sb} go={go} />;
  return <CollectionsList go={go} sb={sb} />;
}

function CollectionsList({ go, sb }: { go: (r: Route) => void; sb: SupabaseClient }) {
  const toast = useToast();
  const [changed, setChanged] = useState<Set<string> | null>(null);

  useEffect(() => {
    let live = true;
    getDrafts(sb)
      .then((snap) => {
        if (live) setChanged(new Set(Object.keys(snap.collections)));
      })
      .catch((err: unknown) => {
        if (!live) return;
        setChanged(new Set());
        toast(err instanceof Error ? err.message : "Could not check for drafts.", "error");
      });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sb]);

  return (
    <div className="py-4">
      <Eyebrow>COLLECTIONS</Eyebrow>
      <h1 className="mt-5 text-[2rem] leading-none tracking-[-0.045em]" style={{ fontWeight: 300, color: INK.bright }}>
        Repeating content.
      </h1>
      <p className="mt-4 max-w-[60ch] text-[15px] leading-relaxed" style={{ color: INK.dim }}>
        Every list the site renders from data — partners, team, navigation, footer,
        legal rows and the rest — lives here as one array per name. Open one to
        add, reorder or edit its items.
      </p>

      <div className="mt-8 space-y-2">
        {NAMES.map((name) => {
          const cfg = COLLECTIONS[name];
          const count = cfg.defaults.length;
          const isChanged = changed?.has(name) ?? false;
          return (
            <button
              key={name}
              type="button"
              onClick={() => go({ module: "collections", id: name })}
              className="flex w-full items-center justify-between gap-4 rounded-[var(--radius-card)] px-5 py-4 text-left transition-colors"
              style={{ background: "var(--color-deep-2)", border: `1px solid ${HAIRLINE}` }}
            >
              <span className="min-w-0">
                <span className="block text-[15.5px] tracking-[-0.02em]" style={{ color: INK.body }}>
                  {cfg.label}
                </span>
                <span className="mono mt-1 block text-[11px]" style={{ color: INK.faint }}>
                  {count} {count === 1 ? "item" : "items"} · {name}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-3">
                {changed === null ? <Spinner size={12} /> : isChanged ? <Badge tone="live">CHANGED</Badge> : null}
                <span aria-hidden="true" style={{ color: INK.faint }}>
                  →
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
