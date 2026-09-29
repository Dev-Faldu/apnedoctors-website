"use client";

/* Task 18 — the item-list editor for one collection.

   Items come from the draft row if one exists, else from the schema's own
   defaults (lib/content/schemas.ts is the source of truth for both the shape
   and the seed data). Every change re-runs the collection's own zod schema
   over the *whole* array; the result both gates saving (invalid state is
   never written) and feeds SchemaForm a flat path->message error map so a
   bad field lights up wherever it is, at any depth. */

import { useEffect, useMemo, useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { COLLECTIONS, type CollectionName } from "@/lib/content/schemas";
import { getDrafts, resetCollection, setCollection } from "@/lib/admin/api";
import type { Route } from "@/lib/admin/router";
import { Badge, Button, Card, Eyebrow, HAIRLINE, INK, Spinner, useToast } from "./ui";
import { defaultForShape, type FieldErrors, type Item, SchemaForm } from "./SchemaForm";

/* COLLECTIONS is a record of per-collection zod configs, each generic over
   its own item type (Partner, Person, NavGroup, ...). A form that has to
   walk *any* of them generically only needs the shape, so the boundary here
   widens every config to one common, erased shape once — rather than
   fighting TypeScript's contravariance on a union of `itemLabel` functions
   at every call site below. */
type AnyCollectionConfig = {
  label: string;
  schema: z.ZodArray<z.ZodObject<z.ZodRawShape>>;
  defaults: unknown[];
  itemLabel: (item: Item) => string;
};

function widen(name: CollectionName): AnyCollectionConfig {
  return COLLECTIONS[name] as unknown as AnyCollectionConfig;
}

type SaveState = "idle" | "saving" | "saved" | "error";

export function CollectionEditor({ name, sb, go }: { name: string; sb: SupabaseClient; go: (r: Route) => void }) {
  const isKnown = (Object.keys(COLLECTIONS) as string[]).includes(name);
  if (!isKnown) {
    return (
      <div className="py-4">
        <Eyebrow>COLLECTIONS</Eyebrow>
        <p className="mt-4 text-[15px]" style={{ color: INK.dim }}>
          {`"${name}" is not a known collection.`}{" "}
          <button type="button" className="underline" onClick={() => go({ module: "collections" })}>
            Back to collections
          </button>
        </p>
      </div>
    );
  }

  return <Editor name={name as CollectionName} sb={sb} go={go} />;
}

function Editor({ name, sb, go }: { name: CollectionName; sb: SupabaseClient; go: (r: Route) => void }) {
  const toast = useToast();
  const config = useMemo(() => widen(name), [name]);
  const itemShape = config.schema.element.shape;

  const [items, setItems] = useState<Item[] | null>(null);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [dragId, setDragId] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");

  const lastSavedRef = useRef<Item[] | null>(null);
  const didInitRef = useRef(false);
  const suppressNextSaveRef = useRef(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ---- load: draft row if present, else the schema's own defaults ---- */
  useEffect(() => {
    let live = true;
    didInitRef.current = false;
    setItems(null);
    getDrafts(sb)
      .then((snap) => {
        if (!live) return;
        const draftItems = snap.collections[name] as Item[] | undefined;
        const initial = ((draftItems ?? config.defaults) as Item[]).map((it) => ({ ...it }));
        lastSavedRef.current = initial;
        setItems(initial);
      })
      .catch((err: unknown) => {
        if (!live) return;
        toast(err instanceof Error ? err.message : "Could not load this collection.", "error");
        const initial = (config.defaults as Item[]).map((it) => ({ ...it }));
        lastSavedRef.current = initial;
        setItems(initial);
      });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, sb]);

  /* ---- validation: the schema's own array-level safeParse, every change ---- */
  const parsed = useMemo(() => (items ? config.schema.safeParse(items) : null), [items, config.schema]);
  const valid = parsed?.success ?? true;
  const errors: FieldErrors = useMemo(() => {
    const map = new Map<string, string>();
    if (parsed && !parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".");
        if (!map.has(key)) map.set(key, issue.message);
      }
    }
    return map;
  }, [parsed]);

  /* ---- debounced autosave: never writes while the schema rejects the array ----

     `valid` is the whole-array safeParse, so this gate blocks anything the
     schema refuses — including an empty array for a collection whose schema
     carries `.min(1)` (careSequence, which the home page indexes
     positionally). Nothing is written, the indicator reads
     "INVALID · NOT SAVED", and the last saved draft is left exactly as it
     was, so a publish can never ship a shape the site cannot render. */
  useEffect(() => {
    if (items === null) return;
    if (!didInitRef.current) {
      didInitRef.current = true;
      return;
    }
    if (suppressNextSaveRef.current) {
      suppressNextSaveRef.current = false;
      return;
    }
    if (!valid) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    const snapshot = items;
    saveTimer.current = setTimeout(() => {
      void doSave(snapshot);
    }, 600);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, valid]);

  async function doSave(snapshot: Item[]) {
    setSaveState("saving");
    try {
      await setCollection(sb, name, snapshot);
      lastSavedRef.current = snapshot;
      setSaveState("saved");
    } catch (err) {
      setSaveState("error");
      setItems(lastSavedRef.current);
      toast(err instanceof Error ? err.message : "Save failed — reverted to the last saved version.", "error");
    }
  }

  /* Guard against leaving mid-write: a write in flight is the one moment a
     tab close could leave the draft in an inconsistent state relative to
     what the user thinks they last saw save. */
  useEffect(() => {
    if (saveState !== "saving") return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [saveState]);

  function toggle(id: string) {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function updateItem(id: string, next: Item) {
    setItems((prev) => (prev ? prev.map((it) => (it.id === id ? next : it)) : prev));
  }

  function move(id: string, dir: -1 | 1) {
    setItems((prev) => {
      if (!prev) return prev;
      const i = prev.findIndex((it) => it.id === id);
      const j = i + dir;
      if (i === -1 || j < 0 || j >= prev.length) return prev;
      const next = prev.slice();
      const tmp = next[i];
      next[i] = next[j];
      next[j] = tmp;
      return next;
    });
  }

  function remove(id: string) {
    if (!window.confirm("Delete this item? This cannot be undone once saved.")) return;
    setItems((prev) => (prev ? prev.filter((it) => it.id !== id) : prev));
  }

  function add() {
    const next = defaultForShape(itemShape);
    setItems((prev) => (prev ? [...prev, next] : [next]));
    // a freshly added item opens expanded, ready to fill in
  }

  async function reset() {
    if (!window.confirm(`Reset "${config.label}" to its published defaults? Custom items here will be lost once this saves.`)) return;
    try {
      await resetCollection(sb, name);
      const fresh = (config.defaults as Item[]).map((it) => ({ ...it }));
      suppressNextSaveRef.current = true;
      lastSavedRef.current = fresh;
      setItems(fresh);
      setSaveState("saved");
      toast(`${config.label} reset to defaults.`);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Reset failed.", "error");
    }
  }

  function onDrop(targetId: string) {
    const draggedId = dragId;
    setDragId(null);
    if (!draggedId || draggedId === targetId) return;
    setItems((prev) => {
      if (!prev) return prev;
      const from = prev.findIndex((it) => it.id === draggedId);
      const to = prev.findIndex((it) => it.id === targetId);
      if (from === -1 || to === -1) return prev;
      const next = prev.slice();
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }

  if (items === null) {
    return (
      <div className="flex items-center gap-3 py-10">
        <Spinner />
        <span className="text-[14px]" style={{ color: INK.dim }}>
          Loading {config.label.toLowerCase()}…
        </span>
      </div>
    );
  }

  /* Does this collection's own schema refuse an empty array? If so the empty
     state is blocking, not advisory, and must say so rather than imply the
     save went through. */
  const emptyRejected = !config.schema.safeParse([]).success;

  return (
    <div className="py-4">
      <p className="mono text-[11px]" style={{ color: INK.ghost }}>
        <button type="button" onClick={() => go({ module: "collections" })} className="hover:underline">
          COLLECTIONS
        </button>
        {" / "}
        <span style={{ color: "#4fc9dd" }}>{name}</span>
      </p>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <Eyebrow>{config.label.toUpperCase()}</Eyebrow>
          <h1 className="mt-2 text-[1.7rem] leading-none tracking-[-0.04em]" style={{ fontWeight: 300, color: INK.bright }}>
            {items.length} {items.length === 1 ? "item" : "items"}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <SaveIndicator state={saveState} valid={valid} />
          <Button variant="ghost" onClick={reset}>
            Reset to defaults
          </Button>
          <Button variant="primary" onClick={add}>
            Add item
          </Button>
        </div>
      </div>

      {items.length === 0 ? (
        <Card className="mt-6 p-4">
          <p className="text-[13.5px]" style={{ color: "#e0964f" }}>
            {emptyRejected
              ? `${config.label} cannot be empty, so nothing has been saved and the last saved version is still live. Add an item, or use "Reset to defaults" to put the published list back.`
              : "This collection is empty. Saving it empty will remove it from every page that renders it."}
          </p>
        </Card>
      ) : null}

      <div className="mt-6 space-y-3">
        {items.map((item, index) => {
          const id = String(item.id ?? "");
          const isOpen = !collapsed.has(id);
          const hasIssue = [...errors.keys()].some((k) => k === id || k.startsWith(`${id}.`));
          return (
            <Card
              key={id}
              className="overflow-hidden"
              style={dragId === id ? { borderColor: "var(--color-live)" } : undefined}
            >
              <div
                className="flex items-center gap-3 px-4 py-3"
                draggable
                onDragStart={() => setDragId(id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => onDrop(id)}
                onDragEnd={() => setDragId(null)}
              >
                <span
                  className="mono shrink-0 cursor-grab select-none text-[13px]"
                  style={{ color: INK.faint }}
                  aria-hidden="true"
                  title="Drag to reorder"
                >
                  ⠿
                </span>
                <button
                  type="button"
                  onClick={() => toggle(id)}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  aria-expanded={isOpen}
                >
                  <span
                    className="shrink-0 text-[10px] transition-transform"
                    style={{ color: INK.faint, transform: isOpen ? "rotate(90deg)" : "none" }}
                    aria-hidden="true"
                  >
                    ▸
                  </span>
                  <span className="truncate text-[14.5px] tracking-[-0.02em]" style={{ color: INK.body }}>
                    {itemLabelSafe(config, item)}
                  </span>
                  {hasIssue ? <Badge tone="alert">ISSUE</Badge> : null}
                </button>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => move(id, -1)}
                    aria-label="Move up"
                    className="mono px-2 py-1 text-[12px] disabled:opacity-30"
                    style={{ color: INK.dim }}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => move(id, 1)}
                    aria-label="Move down"
                    className="mono px-2 py-1 text-[12px] disabled:opacity-30"
                    style={{ color: INK.dim }}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(id)}
                    aria-label="Delete item"
                    className="mono px-2 py-1 text-[12px]"
                    style={{ color: "#e0964f" }}
                  >
                    Delete
                  </button>
                </div>
              </div>

              {isOpen ? (
                <div className="border-t px-4 py-4" style={{ borderColor: HAIRLINE }}>
                  <SchemaForm
                    shape={itemShape}
                    value={item}
                    onChange={(next) => updateItem(id, next)}
                    errors={errors}
                    path={[index]}
                  />
                </div>
              ) : null}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function itemLabelSafe(config: AnyCollectionConfig, item: Item): string {
  try {
    const label = config.itemLabel(item);
    return label && String(label).trim() ? String(label) : `Item ${String(item.id ?? "")}`;
  } catch {
    return `Item ${String(item.id ?? "")}`;
  }
}

function SaveIndicator({ state, valid }: { state: SaveState; valid: boolean }) {
  if (!valid) return <Badge tone="alert">INVALID · NOT SAVED</Badge>;
  if (state === "saving") {
    return (
      <span className="mono flex items-center gap-2 text-[11px]" style={{ color: INK.faint }}>
        <Spinner size={12} /> Saving…
      </span>
    );
  }
  if (state === "saved") return <Badge tone="vital">SAVED</Badge>;
  if (state === "error") return <Badge tone="alert">SAVE FAILED</Badge>;
  return null;
}
