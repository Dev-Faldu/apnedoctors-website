import type { Manifest, Snapshot } from "@/lib/content/types";

export type ChangeKind = "content" | "collection" | "setting";
export type ChangeState = "added" | "changed" | "reset";

export type Change = {
  kind: ChangeKind;
  key: string;
  before: unknown;
  after: unknown;
  label: string;
  route: string;
  state: ChangeState;
};

/* Pure diff between a draft snapshot and the last published one (or `null`
   when nothing has ever been published). Draft/live records only ever hold
   *overrides* — a missing key means "uses its code default" — so presence,
   not value, decides added/reset; value inequality decides changed. */
export function diffSnapshots(draft: Snapshot, live: Snapshot | null, manifest: Manifest): Change[] {
  const contentRoutes = new Map<string, string>();
  for (const f of manifest.fields) contentRoutes.set(f.key, f.route);
  for (const s of manifest.sections) contentRoutes.set(s.key, s.route);
  const collectionRoutes = new Map<string, string>();
  for (const c of manifest.collections) collectionRoutes.set(c.name, c.route);

  const liveContent = live?.content ?? {};
  const liveCollections = live?.collections ?? {};
  const liveSettings = live?.settings ?? {};

  const changes: Change[] = [
    ...diffRecord("content", draft.content, liveContent, (key) => contentRoutes.get(key) ?? "global", (key) => humanize(lastSegment(key))),
    ...diffRecord("collection", draft.collections, liveCollections, (name) => collectionRoutes.get(name) ?? "global", (name) => name),
    ...diffRecord("setting", draft.settings, liveSettings, () => "global", (key) => key),
  ];

  changes.sort((a, b) => (a.route === b.route ? a.key.localeCompare(b.key) : a.route.localeCompare(b.route)));
  return changes;
}

function diffRecord(
  kind: ChangeKind,
  draftRecord: Record<string, unknown>,
  liveRecord: Record<string, unknown>,
  routeFor: (key: string) => string,
  labelFor: (key: string) => string,
): Change[] {
  const out: Change[] = [];
  const keys = new Set([...Object.keys(draftRecord), ...Object.keys(liveRecord)]);
  for (const key of keys) {
    const hasDraft = Object.prototype.hasOwnProperty.call(draftRecord, key);
    const hasLive = Object.prototype.hasOwnProperty.call(liveRecord, key);
    const before = hasLive ? liveRecord[key] : undefined;
    const after = hasDraft ? draftRecord[key] : undefined;

    let state: ChangeState | null = null;
    if (hasDraft && !hasLive) state = "added";
    else if (!hasDraft && hasLive) state = "reset";
    else if (hasDraft && hasLive && !deepEqual(before, after)) state = "changed";

    if (!state) continue;
    out.push({ kind, key, before, after, label: labelFor(key), route: routeFor(key), state });
  }
  return out;
}

function lastSegment(key: string): string {
  const parts = key.split(".");
  return parts[parts.length - 1] || key;
}

/* "ctaLabel" / "cta_label" / "cta-label" -> "Cta Label" */
function humanize(segment: string): string {
  const spaced = segment
    .replace(/[_-]+/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .trim();
  const words = spaced ? spaced.split(/\s+/) : [segment];
  return words.map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : w)).join(" ");
}

/* Structural equality for jsonb-shaped values (primitives, arrays, plain
   objects) — no library dependency needed for this. Array order matters
   (collections are ordered lists); object key order does not. */
function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a === null || b === null) return a === b;
  if (typeof a !== typeof b) return false;

  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b)) return false;
    if (a.length !== b.length) return false;
    return a.every((v, i) => deepEqual(v, b[i]));
  }

  if (typeof a === "object" && typeof b === "object") {
    const ao = a as Record<string, unknown>;
    const bo = b as Record<string, unknown>;
    const ak = Object.keys(ao);
    const bk = Object.keys(bo);
    if (ak.length !== bk.length) return false;
    return ak.every((k) => Object.prototype.hasOwnProperty.call(bo, k) && deepEqual(ao[k], bo[k]));
  }

  return false;
}
