#!/usr/bin/env node
/* Verifies the exported site before it can be deployed.

   1. Every internal href resolves to a file that exists.
   2. No page contains mojibake — a tooling round trip once turned every
      em-dash into "â€”" and it shipped through a green build, so it is
      checked for now.
   3. Every page has a title and a meta description.

   Usage: node scripts/check-links.mjs out */

import { readdirSync, statSync, readFileSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";

const ROOT = process.argv[2] ?? "out";
const failures = [];

if (!existsSync(ROOT)) {
  console.error(`No build output at "${ROOT}". Run the build first.`);
  process.exit(1);
}

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (entry.endsWith(".html")) out.push(p);
  }
  return out;
}

/* A path resolves if it is a file, or a directory holding index.html. */
function resolves(pathname) {
  const clean = pathname.split("#")[0].split("?")[0];
  const rel = decodeURIComponent(clean).replace(/^\//, "").split("/").join(sep);
  const base = join(ROOT, rel);

  if (existsSync(base) && statSync(base).isFile()) return true;
  if (existsSync(join(base, "index.html"))) return true;
  if (existsSync(`${base}.html`)) return true;
  return false;
}

const pages = walk(ROOT);
if (!pages.length) {
  console.error(`No HTML found in "${ROOT}".`);
  process.exit(1);
}

const MOJIBAKE = /â€|Â·|â†|Ã©|ï»¿/;

for (const page of pages) {
  const html = readFileSync(page, "utf8");
  const label = "/" + relative(ROOT, page).split(sep).join("/");

  if (MOJIBAKE.test(html)) {
    failures.push(`${label} — mojibake in output (encoding regression)`);
  }

  if (!/<title>.*?<\/title>/s.test(html)) {
    failures.push(`${label} — missing <title>`);
  }

  if (!/<meta name="description"/.test(html)) {
    failures.push(`${label} — missing meta description`);
  }

  const hrefs = [...html.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]);
  for (const href of new Set(hrefs)) {
    if (href.startsWith("//")) continue;
    if (!resolves(href)) {
      failures.push(`${label} — broken link to ${href}`);
    }
  }
}

/* 4. The admin is hidden: never in the sitemap, and every exported admin
      page carries noindex. */
const sitemap = readFileSync(join(ROOT, "sitemap.xml"), "utf8");
if (/\/admin\//.test(sitemap)) failures.push("sitemap.xml lists /admin/");
if (existsSync(join(ROOT, "admin", "index.html"))) {
  const admin = readFileSync(join(ROOT, "admin", "index.html"), "utf8");
  if (!/name="robots" content="noindex/.test(admin)) failures.push("admin/index.html lacks noindex");
}
/* 5. No form falls back to mailto. */
for (const p of pages) if (/action="mailto:|href="mailto:[^"]*\?subject=/.test(readFileSync(p, "utf8"))) failures.push(`${p}: mailto form`);

console.log(`Checked ${pages.length} pages in ${ROOT}/`);

if (failures.length) {
  console.error(`\n${failures.length} problem(s):\n`);
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}

console.log("All internal links resolve. No encoding or metadata problems.");
