"use client";

/* The chrome every content field wears, and the one save rule they all share.

   A field row is deliberately not the `Field` from ui.tsx: that one wraps its
   control in a <label>, and this row carries two buttons (reset, and whatever
   the control adds) which must not live inside a label. Everything else —
   colours, type, the badge — is ui.tsx's.

   The save rule: a field holds the text being typed, the parent holds the
   draft snapshot. On blur, if the text differs from what the server last
   accepted, the parent's `commit` runs; if it rejects (it has already rolled
   its own state back and toasted), the box returns to the last accepted
   value rather than sitting there showing an edit that was never stored. */

import { useEffect, useRef, useState } from "react";
import { Badge, HAIRLINE, INK, Spinner } from "@/components/admin/ui";

/* "ctaLabel" / "cta_label" / "cta-label" -> "Cta label". Same shape as
   lib/admin/diff.ts's humanize, kept local so a client bundle never has to
   pull the diff module in for one string helper. */
export function humanize(segment: string): string {
  const spaced = segment
    .replace(/[_-]+/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .trim();
  const words = spaced ? spaced.split(/\s+/) : [segment];
  return words.map((w, i) => (i === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w.toLowerCase())).join(" ");
}

export function lastSegment(key: string): string {
  const parts = key.split(".");
  return parts[parts.length - 1] || key;
}

export function fieldLabel(key: string): string {
  return humanize(lastSegment(key));
}

/* Empty string is not a value: a cleared box means "no override", which is a
   deleted row, which is the code default coming back. */
export type FieldCommit = (value: string | null) => Promise<void>;

export function useFieldEditor(value: string | null, commit: FieldCommit) {
  const [draft, setDraft] = useState(value ?? "");
  const [saving, setSaving] = useState(false);
  /* What the server last accepted — the only thing "changed?" may be measured
     against. A ref, not state: nothing re-renders when it moves. */
  const accepted = useRef(value ?? "");

  useEffect(() => {
    /* An external change (a reset, or a rollback) wins over whatever is in the
       box; typing is never interrupted because the parent only ever changes
       `value` as the result of a commit. */
    setDraft(value ?? "");
    accepted.current = value ?? "";
  }, [value]);

  async function flush() {
    const next = draft;
    if (next === accepted.current) return;
    const previous = accepted.current;
    accepted.current = next;
    setSaving(true);
    try {
      await commit(next === "" ? null : next);
    } catch {
      accepted.current = previous;
      setDraft(previous);
    } finally {
      setSaving(false);
    }
  }

  async function reset() {
    setSaving(true);
    try {
      await commit(null);
      accepted.current = "";
      setDraft("");
    } catch {
      /* the parent toasted; leave the box as it was */
    } finally {
      setSaving(false);
    }
  }

  return { draft, setDraft, flush, reset, saving };
}

export function FieldRow({
  fieldKey,
  changed,
  saving,
  onReset,
  hint,
  warning,
  children,
}: {
  fieldKey: string;
  changed: boolean;
  saving: boolean;
  onReset: () => void;
  hint?: string;
  warning?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="px-4 py-4 sm:px-5" style={{ borderTop: `1px solid ${HAIRLINE}` }}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <label htmlFor={`f-${fieldKey}`} className="label-sm min-w-0 flex-1" style={{ color: INK.soft }}>
          {fieldLabel(fieldKey)}
        </label>
        <span className="flex shrink-0 items-center gap-2.5">
          {saving ? <Spinner size={12} /> : null}
          <Badge tone={changed ? "vital" : "neutral"}>{changed ? "CHANGED" : "DEFAULT"}</Badge>
          <button
            type="button"
            onClick={onReset}
            disabled={!changed || saving}
            className="mono text-[10px] uppercase tracking-[0.1em]"
            style={{
              color: changed ? INK.dim : INK.ghost,
              opacity: changed ? 1 : 0.45,
              cursor: changed ? "pointer" : "not-allowed",
            }}
            aria-label={`Reset ${fieldKey} to its default`}
          >
            Reset
          </button>
        </span>
      </div>

      {/* The key is shown because it is the thing the content layer and the
          publish diff both speak in — hiding it makes a support question
          unanswerable. */}
      <p className="mono mt-1 truncate text-[10.5px]" style={{ color: INK.ghost }} title={fieldKey}>
        {fieldKey}
      </p>

      <div className="mt-2.5">{children}</div>

      {warning ? (
        <p className="mono mt-2 text-[11px]" style={{ color: "#e0964f" }}>
          {warning}
        </p>
      ) : hint ? (
        <p className="mt-2 text-[12.5px] leading-snug" style={{ color: INK.faint }}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
