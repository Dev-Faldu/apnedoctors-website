"use client";

/* Task 18 — the generic, recursive, zod-driven form.

   Every collection item (and every nested object/array inside one — nav's
   columns[].links[], footerColumns' links[]) is rendered by walking a
   z.ZodRawShape and switching on the *unwrapped* type of each field. Nothing
   here knows about Partner, NavGroup or CareStep by name; it only knows
   ZodString / ZodNumber / ZodBoolean / ZodEnum / ZodArray / ZodObject.

   `errors` is a flat map from a dot-joined path (matching zod's issue.path,
   e.g. "0.name" or "0.columns.1.links.0.label") to that issue's message, so
   a single top-level safeParse in CollectionEditor lights up the exact field
   at any depth without this component knowing about validation itself. */

import { useRef, useState } from "react";
import { z } from "zod";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { Button, Card, Field, HAIRLINE, INK, Input, Select, Switch, Textarea } from "./ui";

export type Item = Record<string, unknown>;
export type FieldErrors = Map<string, string>;

/* ---------------------------------------------------------------- helpers */

function unwrap(t: z.ZodTypeAny): z.ZodTypeAny {
  return t instanceof z.ZodOptional ? unwrap(t.unwrap()) : t;
}

/** "fracH" -> "Frac H", "portrait" -> "Portrait", "care_step" -> "Care step". */
export function humanize(key: string): string {
  const spaced = key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .toLowerCase();
  return spaced ? spaced.charAt(0).toUpperCase() + spaced.slice(1) : key;
}

function defaultForType(t: z.ZodTypeAny): unknown {
  const base = unwrap(t);
  if (base instanceof z.ZodString) return "";
  if (base instanceof z.ZodNumber) return 0;
  if (base instanceof z.ZodBoolean) return false;
  if (base instanceof z.ZodEnum) return (base.options as string[])[0] ?? "";
  if (base instanceof z.ZodArray) return [];
  if (base instanceof z.ZodObject) return defaultForShape(base.shape as z.ZodRawShape);
  return "";
}

/** Builds a fresh item (or nested object) from a shape: empty strings, 0,
   false, [], the first enum value — and a new short id for any `id` field,
   per the brief's "Add item" rule. */
export function defaultForShape(shape: z.ZodRawShape): Item {
  const out: Item = {};
  for (const key of Object.keys(shape)) {
    out[key] = key === "id" ? crypto.randomUUID().slice(0, 8) : defaultForType(shape[key]);
  }
  return out;
}

function pathKey(path: (string | number)[]): string {
  return path.join(".");
}

/* -------------------------------------------------------------- SchemaForm */

export function SchemaForm({
  shape,
  value,
  onChange,
  errors,
  path,
}: {
  shape: z.ZodRawShape;
  value: Item;
  onChange: (next: Item) => void;
  errors: FieldErrors;
  path: (string | number)[];
}) {
  const setKey = (key: string, v: unknown) => onChange({ ...value, [key]: v });

  return (
    <div className="space-y-4">
      {Object.keys(shape).map((key) => {
        const fieldPath = [...path, key];
        const errMsg = errors.get(pathKey(fieldPath));
        const raw = shape[key];
        const base = unwrap(raw);
        const val = value[key];
        const label = key === "id" ? "ID" : humanize(key);

        /* The stable key — shown, never edited. */
        if (key === "id") {
          return (
            <Field key={key} label={label} hint="Stable key, not editable">
              <Input value={String(val ?? "")} disabled readOnly />
            </Field>
          );
        }

        /* Media fields open the picker; the URL is still a plain text field
           underneath so a pasted path works without the picker too. */
        if ((key === "logo" || key === "portrait") && base instanceof z.ZodString) {
          return (
            <MediaField
              key={key}
              label={label}
              value={typeof val === "string" ? val : ""}
              onChange={(v) => setKey(key, v)}
              error={errMsg}
            />
          );
        }

        if (base instanceof z.ZodBoolean) {
          return (
            <div key={key} className="py-1">
              <Switch on={Boolean(val)} onChange={(v) => setKey(key, v)} label={label} />
              {errMsg ? (
                <p className="mono mt-2 text-[11px]" style={{ color: "#e0964f" }}>
                  {errMsg}
                </p>
              ) : null}
            </div>
          );
        }

        if (base instanceof z.ZodEnum) {
          const options = base.options as string[];
          return (
            <Field key={key} label={label} error={errMsg}>
              <Select
                options={options.map((o) => ({ value: o, label: o }))}
                value={typeof val === "string" ? val : options[0] ?? ""}
                onChange={(v) => setKey(key, v)}
              />
            </Field>
          );
        }

        if (base instanceof z.ZodNumber) {
          const n = typeof val === "number" && Number.isFinite(val) ? val : 0;
          return (
            <Field key={key} label={label} error={errMsg}>
              <Input
                type="number"
                value={String(n)}
                onChange={(e) => {
                  const next = e.currentTarget.valueAsNumber;
                  setKey(key, Number.isNaN(next) ? 0 : next);
                }}
              />
            </Field>
          );
        }

        if (base instanceof z.ZodArray) {
          const inner = unwrap(base.element);
          const arr = Array.isArray(val) ? (val as unknown[]) : [];

          if (inner instanceof z.ZodObject) {
            return (
              <ObjectArrayField
                key={key}
                label={label}
                shape={inner.shape as z.ZodRawShape}
                items={arr as Item[]}
                onChange={(next) => setKey(key, next)}
                errors={errors}
                path={fieldPath}
              />
            );
          }

          /* Every non-object array in this schema set is string[]. */
          return (
            <ChipsField
              key={key}
              label={label}
              value={arr.map((v) => String(v))}
              onChange={(next) => setKey(key, next)}
              error={errMsg}
            />
          );
        }

        if (base instanceof z.ZodObject) {
          return (
            <Card key={key} className="p-4">
              <p className="label-sm mb-3" style={{ color: INK.fainter }}>
                {label}
              </p>
              <SchemaForm
                shape={base.shape as z.ZodRawShape}
                value={(val ?? {}) as Item}
                onChange={(next) => setKey(key, next)}
                errors={errors}
                path={fieldPath}
              />
            </Card>
          );
        }

        /* Fallback: treat as a string field. Long defaults get a Textarea —
           using the *current* value's length as the "is this prose" signal,
           since a generic walker has no per-field notion of "the" default
           once the item has been edited at all. */
        const str = typeof val === "string" ? val : String(val ?? "");
        const long = str.length > 80;
        return (
          <Field key={key} label={label} error={errMsg}>
            {long ? (
              <Textarea value={str} onChange={(e) => setKey(key, e.currentTarget.value)} />
            ) : (
              <Input value={str} onChange={(e) => setKey(key, e.currentTarget.value)} />
            )}
          </Field>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------- MediaField */

function MediaField({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Field label={label} error={error}>
      <div className="flex gap-2">
        <Input value={value} onChange={(e) => onChange(e.currentTarget.value)} placeholder="/path/to/image.png" />
        <Button variant="ghost" onClick={() => setOpen(true)}>
          Browse
        </Button>
      </div>
      <MediaPicker
        open={open}
        onClose={() => setOpen(false)}
        onPick={(url) => {
          onChange(url);
          setOpen(false);
        }}
      />
    </Field>
  );
}

/* -------------------------------------------------------------- ChipsField */

function ChipsField({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  error?: string;
}) {
  const [draft, setDraft] = useState("");
  const commit = () => {
    const v = draft.trim();
    if (v) onChange([...value, v]);
    setDraft("");
  };
  return (
    <Field label={label} error={error}>
      {value.length ? (
        <div className="mb-2 flex flex-wrap gap-2">
          {value.map((v, i) => (
            <button
              key={`${v}-${i}`}
              type="button"
              onClick={() => onChange(value.filter((_, j) => j !== i))}
              className="badge"
              style={{ background: "rgba(255,255,255,0.06)", color: INK.soft, cursor: "pointer" }}
              title="Click to remove"
              aria-label={`Remove ${v}`}
            >
              {v} ×
            </button>
          ))}
        </div>
      ) : null}
      <Input
        value={draft}
        onChange={(e) => setDraft(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit();
          }
        }}
        placeholder="Type and press Enter"
      />
    </Field>
  );
}

/* --------------------------------------------------------- ObjectArrayField */

/* Row identity for nested arrays.

   A nested row's React key used to be its array index, so UI state that lives
   inside a row — MediaField's `open` picker, a focused input, a ChipsField
   draft — stayed attached to the position rather than to the row: delete link
   #1 and link #2's open picker appears to belong to what is now row #1.

   Rows whose schema has an `id` (nav's links[]) key by it. Rows whose schema
   has none (nav's columns[], footerColumns' links[]) get a generated key held
   in a ref, reordered and spliced by the same handlers that reorder and splice
   the data, so a key follows its row through a move or a delete. The ref is
   reconciled during render only when the array's length changed underneath us
   (first render, or the parent loading a different item) — after our own
   handlers the lengths already agree, so nothing is re-minted and nothing
   remounts. */
let rowKeySeq = 0;
function nextRowKey(): string {
  rowKeySeq += 1;
  return `row-${rowKeySeq}`;
}

function ObjectArrayField({
  label,
  shape,
  items,
  onChange,
  errors,
  path,
}: {
  label: string;
  shape: z.ZodRawShape;
  items: Item[];
  onChange: (next: Item[]) => void;
  errors: FieldErrors;
  path: (string | number)[];
}) {
  const rowKeys = useRef<string[]>([]);
  if (rowKeys.current.length !== items.length) {
    rowKeys.current = items.map((_, i) => rowKeys.current[i] ?? nextRowKey());
  }
  const keyFor = (item: Item, i: number): string =>
    typeof item.id === "string" && item.id ? item.id : rowKeys.current[i];

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = items.slice();
    const tmp = next[i];
    next[i] = next[j];
    next[j] = tmp;
    const keys = rowKeys.current.slice();
    const kt = keys[i];
    keys[i] = keys[j];
    keys[j] = kt;
    rowKeys.current = keys;
    onChange(next);
  };
  const remove = (i: number) => {
    if (!window.confirm(`Remove this ${label.toLowerCase()} entry?`)) return;
    rowKeys.current = rowKeys.current.filter((_, idx) => idx !== i);
    onChange(items.filter((_, idx) => idx !== i));
  };
  const add = () => {
    rowKeys.current = [...rowKeys.current, nextRowKey()];
    onChange([...items, defaultForShape(shape)]);
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="label-sm" style={{ color: INK.fainter }}>
          {label}
        </span>
        <Button variant="ghost" onClick={add}>
          Add
        </Button>
      </div>

      <div className="mt-3 space-y-3">
        {items.map((item, i) => (
          <Card key={keyFor(item, i)} className="p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="mono text-[11px]" style={{ color: INK.faint }}>
                #{i + 1}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                  aria-label="Move up"
                  className="mono px-2 py-1 text-[12px] disabled:opacity-30"
                  style={{ color: INK.dim }}
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => move(i, 1)}
                  disabled={i === items.length - 1}
                  aria-label="Move down"
                  className="mono px-2 py-1 text-[12px] disabled:opacity-30"
                  style={{ color: INK.dim }}
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => remove(i)}
                  aria-label="Remove entry"
                  className="mono px-2 py-1 text-[12px]"
                  style={{ color: "#e0964f" }}
                >
                  ✕
                </button>
              </div>
            </div>
            <SchemaForm
              shape={shape}
              value={item}
              onChange={(next) => {
                const arr = items.slice();
                arr[i] = next;
                onChange(arr);
              }}
              errors={errors}
              path={[...path, i]}
            />
          </Card>
        ))}
        {items.length === 0 ? (
          <p className="text-[13px]" style={{ color: INK.faint, border: `1px dashed ${HAIRLINE}`, borderRadius: "var(--radius-chip)", padding: "10px 12px" }}>
            None yet.
          </p>
        ) : null}
      </div>
    </div>
  );
}
