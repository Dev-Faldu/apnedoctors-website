#!/usr/bin/env node
/* Task 22 — folds content-driven SEO settings into the committed vercel.json
   at build time. Runs after `next build` (see the `build` script).

   1. Reads .content/snapshot.json (shape { content, collections, settings }).
      Missing or malformed -> change nothing, print one line, exit 0.
   2. Appends settings.redirects after the committed redirects in vercel.json
      -- drafts never remove or reorder what's committed. An entry whose
      source a committed redirect already claims is skipped (the committed
      one wins). If the draft list itself has a problem (a bad source, a
      loop, a chain over 10 hops), the whole list is skipped and the reason
      is printed -- never write a broken config.
   3. When NEXT_PUBLIC_SUPABASE_URL is set, the CSP's `https://*.supabase.co`
      / `wss://*.supabase.co` wildcards in connect-src, img-src and
      form-action are pinned to that exact host.
   4. Writes vercel.json only when the result actually differs from what's
      on disk; prints a one-line summary. Running it twice in a row is a
      no-op the second time.
   5. Never throws: any unexpected error prints a warning and exits 0 --
      a content problem must not fail a deploy.

   validateRedirectsForBuild below is a plain-JS re-implementation of
   lib/content/schemas.ts's validateRedirects. That file is TypeScript and
   this script runs under plain node with no loader, so it can't be imported
   here -- lib/content/schemas.ts holds the UI-side copy admin/Seo.tsx uses;
   this is the build-side copy. tests/vercel-config.test.ts exercises this
   copy directly to keep the two from drifting apart silently. */

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VERCEL_JSON_PATH = path.join(ROOT, "vercel.json");
const SNAPSHOT_PATH = path.join(ROOT, ".content", "snapshot.json");

/* ---------------------------------------------------- redirect validation */

/** Same semantics as lib/content/schemas.ts's validateRedirects: returns
 *  human-readable problems, an empty array means the list is valid. */
export function validateRedirectsForBuild(list) {
  const problems = [];
  const bySource = new Map(list.map((r) => [r.source.replace(/\/$/, ""), r]));
  const reported = new Set();
  for (const r of list) {
    if (!r.source.startsWith("/")) {
      problems.push(`source "${r.source}" must start with /`);
      continue;
    }
    const key = r.source.replace(/\/$/, "");
    if (reported.has(key)) continue;
    const seen = [r.source, r.destination];
    let next = bySource.get(r.destination.replace(/\/$/, ""));
    while (next) {
      if (next.destination.replace(/\/$/, "") === key) {
        seen.push(next.destination);
        problems.push(`${seen.join(" -> ")} loops`);
        for (const s of seen) reported.add(s.replace(/\/$/, ""));
        break;
      }
      if (seen.length > 10) {
        problems.push(`${r.source} chains more than 10 redirects`);
        break;
      }
      seen.push(next.destination);
      next = bySource.get(next.destination.replace(/\/$/, ""));
    }
  }
  return problems;
}

function isWellFormedRedirect(r) {
  return (
    r !== null &&
    typeof r === "object" &&
    typeof r.source === "string" &&
    typeof r.destination === "string" &&
    typeof r.permanent === "boolean"
  );
}

/* ---------------------------------------------------------- snapshot shape */

export function isValidSnapshot(snapshot) {
  return (
    snapshot !== null &&
    typeof snapshot === "object" &&
    typeof snapshot.content === "object" &&
    snapshot.content !== null &&
    typeof snapshot.collections === "object" &&
    snapshot.collections !== null &&
    typeof snapshot.settings === "object" &&
    snapshot.settings !== null
  );
}

/* --------------------------------------------------------------- CSP host */

const CSP_WILDCARD_HTTPS = "https://*.supabase.co";
const CSP_WILDCARD_WSS = "wss://*.supabase.co";

function pinCsp(headers, supabaseUrl) {
  let host;
  try {
    host = new URL(supabaseUrl).host;
  } catch {
    return { headers, changed: false };
  }
  if (!host) return { headers, changed: false };

  const httpsHost = `https://${host}`;
  const wssHost = `wss://${host}`;
  let changed = false;

  const next = (headers ?? []).map((group) => {
    if (!Array.isArray(group.headers)) return group;
    const nextHeaders = group.headers.map((entry) => {
      if (entry.key !== "Content-Security-Policy" || typeof entry.value !== "string") return entry;
      if (!entry.value.includes(CSP_WILDCARD_HTTPS) && !entry.value.includes(CSP_WILDCARD_WSS)) return entry;
      const value = entry.value.split(CSP_WILDCARD_HTTPS).join(httpsHost).split(CSP_WILDCARD_WSS).join(wssHost);
      changed = true;
      return { ...entry, value };
    });
    return { ...group, headers: nextHeaders };
  });

  return { headers: next, changed };
}

/* ------------------------------------------------------------- buildConfig */

/** Pure and filesystem-free so it can be unit tested directly.
 *  base: the parsed committed vercel.json.
 *  snapshot: the parsed .content/snapshot.json, or null/malformed (caller
 *    decides whether to call this at all -- see main()).
 *  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL, or undefined.
 *  Returns { config, notes } -- notes is a list of one-line reasons for
 *  whatever did or didn't happen, for main() to print. */
export function buildConfig(base, snapshot, supabaseUrl) {
  const notes = [];
  let config = base;

  const draftRedirects = snapshot?.settings?.redirects;
  if (Array.isArray(draftRedirects) && draftRedirects.length > 0) {
    if (!draftRedirects.every(isWellFormedRedirect)) {
      notes.push("skipped settings.redirects: malformed entries");
    } else {
      const problems = validateRedirectsForBuild(draftRedirects);
      if (problems.length > 0) {
        notes.push(`skipped settings.redirects: ${problems.join("; ")}`);
      } else {
        const committedSources = new Set((base.redirects ?? []).map((r) => r.source.replace(/\/$/, "")));
        const additions = draftRedirects
          .filter((r) => !committedSources.has(r.source.replace(/\/$/, "")))
          .map((r) => ({ source: r.source, destination: r.destination, permanent: r.permanent }));
        const skipped = draftRedirects.length - additions.length;
        if (additions.length > 0) {
          config = { ...config, redirects: [...(base.redirects ?? []), ...additions] };
          notes.push(
            `appended ${additions.length} redirect(s) from settings.redirects` +
              (skipped > 0 ? ` (${skipped} already committed, skipped)` : ""),
          );
        } else if (skipped > 0) {
          notes.push(`settings.redirects added nothing new (${skipped} already committed)`);
        }
      }
    }
  }

  if (supabaseUrl) {
    const { headers, changed } = pinCsp(config.headers, supabaseUrl);
    if (changed) {
      config = { ...config, headers };
      const host = (() => {
        try {
          return new URL(supabaseUrl).host;
        } catch {
          return supabaseUrl;
        }
      })();
      notes.push(`pinned CSP Supabase host to ${host}`);
    }
  }

  return { config, notes };
}

/* -------------------------------------------------------------------- main */

function main() {
  try {
    if (!existsSync(SNAPSHOT_PATH)) {
      console.log("vercel.json: unchanged (no content snapshot)");
      return;
    }

    let snapshot;
    try {
      snapshot = JSON.parse(readFileSync(SNAPSHOT_PATH, "utf8"));
    } catch {
      console.log("vercel.json: unchanged (no content snapshot)");
      return;
    }
    if (!isValidSnapshot(snapshot)) {
      console.log("vercel.json: unchanged (no content snapshot)");
      return;
    }

    const baseText = readFileSync(VERCEL_JSON_PATH, "utf8");
    const base = JSON.parse(baseText);

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || undefined;
    const { config, notes } = buildConfig(base, snapshot, supabaseUrl);

    if (JSON.stringify(config) === JSON.stringify(base)) {
      console.log(`vercel.json: unchanged${notes.length ? ` (${notes.join("; ")})` : ""}`);
      return;
    }

    writeFileSync(VERCEL_JSON_PATH, `${JSON.stringify(config, null, 2)}\n`, "utf8");
    console.log(`vercel.json: updated -- ${notes.join("; ")}`);
  } catch (err) {
    console.warn(`vercel-config: skipped due to an unexpected error -- ${err instanceof Error ? err.message : String(err)}`);
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) main();
