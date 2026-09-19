import { readFileSync } from "node:fs";
import type { ZodType } from "zod";
import type { FieldType, RouteMeta, Snapshot } from "./types";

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
    return { content: {}, collections: {}, settings: {} };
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
  /* A typed setting (announcement bar, redirects, …). Anything that does not
     validate against the schema — missing, malformed, wrong shape — falls back. */
  function setting<T>(key: string, schema: ZodType<T>, fallback: T): T {
    const p = schema.safeParse(snap.settings[key]);
    return p.success ? p.data : fallback;
  }
  return { c, section, collection, meta, setting };
}
