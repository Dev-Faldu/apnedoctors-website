"use client";

/* Renders the output of lib/admin/diff's diffSnapshots: drafts vs the last
   published snapshot, grouped by the route each change belongs to. Pure
   presentation — Publish.tsx owns fetching the snapshots and calling
   diffSnapshots(); this file only knows how to lay the result out. */

import { useState } from "react";
import type { Change, ChangeState } from "@/lib/admin/diff";
import { Badge, type BadgeTone, HAIRLINE_SOFT, INK } from "./ui";

const TONE_FOR_STATE: Record<ChangeState, BadgeTone> = {
  added: "vital",
  changed: "live",
  reset: "neutral",
};

const TRUNCATE_AT = 120;

/* Drafts/settings/collections hold jsonb — a value can be a string, a
   number, a boolean, an array or a plain object. Strings print as-is (that's
   the "rich value" case the truncation is really for); everything else
   prints as compact JSON so an item add/reorder is still legible at a
   glance. `undefined` means "uses its code default", which diffSnapshots
   itself treats as a first-class state (added/reset), not an empty string. */
function formatValue(value: unknown): string {
  if (value === undefined) return "(default)";
  if (typeof value === "string") return value.length ? value : "(empty)";
  return JSON.stringify(value);
}

function ChangeValue({ value }: { value: unknown }) {
  const [expanded, setExpanded] = useState(false);
  const full = formatValue(value);
  const isLong = full.length > TRUNCATE_AT;
  const shown = expanded || !isLong ? full : `${full.slice(0, TRUNCATE_AT)}…`;

  return (
    <span className="inline-flex flex-wrap items-baseline gap-2">
      <span
        className="mono"
        style={{
          color: INK.faint,
          whiteSpace: expanded ? "pre-wrap" : "normal",
          wordBreak: "break-word",
        }}
      >
        {shown}
      </span>
      {isLong ? (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mono shrink-0 underline-offset-2 hover:underline"
          style={{ color: INK.dim, fontSize: "10.5px" }}
        >
          {expanded ? "Show less" : "Show full value"}
        </button>
      ) : null}
    </span>
  );
}

function ChangeRow({ change }: { change: Change }) {
  return (
    <li className="py-3" style={{ borderBottom: `1px solid ${HAIRLINE_SOFT}` }}>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={TONE_FOR_STATE[change.state]}>{change.state}</Badge>
        <span className="text-[14px] tracking-[-0.015em]" style={{ color: INK.body }}>
          {change.label}
        </span>
        <span className="mono text-[10px]" style={{ color: INK.ghost }}>
          {change.kind}
        </span>
      </div>
      <div className="mt-1.5 text-[12.5px] leading-relaxed">
        <ChangeValue value={change.before} />
        <span className="mx-2" aria-hidden="true" style={{ color: INK.ghost }}>
          →
        </span>
        <ChangeValue value={change.after} />
      </div>
    </li>
  );
}

export function ChangeList({ changes }: { changes: Change[] }) {
  const groups: { route: string; items: Change[] }[] = [];
  for (const change of changes) {
    const last = groups[groups.length - 1];
    if (last && last.route === change.route) last.items.push(change);
    else groups.push({ route: change.route, items: [change] });
  }

  return (
    <div className="space-y-7">
      {groups.map((g) => (
        <div key={g.route}>
          <p className="label-sm flex items-center gap-2" style={{ color: INK.fainter }}>
            <span>{g.route}</span>
            <span aria-hidden="true">·</span>
            <span>{g.items.length === 1 ? "1 change" : `${g.items.length} changes`}</span>
          </p>
          <ul className="mt-2">
            {g.items.map((c) => (
              <ChangeRow key={`${c.kind}:${c.key}`} change={c} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
