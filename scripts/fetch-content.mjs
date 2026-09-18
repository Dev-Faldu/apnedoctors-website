#!/usr/bin/env node
/* Runs before `next build`. Writes .content/snapshot.json from Supabase, or an
   empty snapshot when the project is not configured, so the site always
   builds from its in-code defaults at minimum.

   CONTENT_SOURCE=draft reads the draft tables (preview builds);
   otherwise the newest ready publish is used. */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(import.meta.url), "..", "..");
const OUT_DIR = join(ROOT, ".content");
const OUT = join(OUT_DIR, "snapshot.json");
const EMPTY = { content: {}, collections: {}, settings: {} };

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function rest(path) {
  const res = await fetch(`${url}/rest/v1/${path}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`);
  return res.json();
}

function fold(rows, k, v) {
  return Object.fromEntries(rows.map((r) => [r[k], r[v]]));
}

async function load() {
  if (!url || !key) { console.log("content: no Supabase env, building from defaults"); return EMPTY; }
  if (process.env.CONTENT_SOURCE === "draft") {
    const [content, collections, settings] = await Promise.all([
      rest("content?select=key,value"), rest("collections?select=name,items"), rest("settings?select=key,value"),
    ]);
    console.log(`content: drafts (${content.length} keys)`);
    return { content: fold(content, "key", "value"), collections: fold(collections, "name", "items"), settings: fold(settings, "key", "value") };
  }
  const rows = await rest("publishes?select=snapshot,created_at&status=eq.ready&order=created_at.desc&limit=1");
  if (!rows.length) { console.log("content: nothing published yet, building from defaults"); return EMPTY; }
  console.log(`content: publish from ${rows[0].created_at}`);
  return rows[0].snapshot;
}

mkdirSync(OUT_DIR, { recursive: true });
try {
  writeFileSync(OUT, JSON.stringify(await load()));
} catch (err) {
  console.warn(`content: fetch failed (${err.message}); building from defaults`);
  writeFileSync(OUT, JSON.stringify(EMPTY));
}
