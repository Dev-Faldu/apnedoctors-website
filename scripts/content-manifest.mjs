#!/usr/bin/env node
/* Enumerates every content key on the site by reading the source with the
   TypeScript compiler, so the admin never depends on a hand-maintained list.

   Usage: node scripts/content-manifest.mjs           (writes lib/content/manifest.json)
          node scripts/content-manifest.mjs --check   (fails if the file is stale) */
import ts from "typescript";
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(import.meta.url), "..", "..");
const OUT = join(ROOT, "lib", "content", "manifest.json");
const ACCESSORS = new Set(["c", "section", "collection", "meta"]);

/* Entries are sorted before descending: readdirSync returns filesystem order,
   which differs between the NTFS checkout a manifest is generated on and the
   ext4 builder that verifies it with --check. */
export function walk(dir, out = []) {
  for (const e of readdirSync(dir).sort()) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) { if (e !== "admin") walk(p, out); }
    else if (/\.tsx?$/.test(e)) out.push(p);
  }
  return out;
}

/* app/platform/os/page.tsx -> /platform/os ; app/page.tsx -> / .
   Anything else (components/*) is attributed by its key: home.* belongs to
   the home page, everything else is shared chrome -> global. */
function routeOf(rel, key = "") {
  const m = rel.match(/^app\/(.*?)\/?page\.tsx$/);
  if (m) return "/" + m[1];
  return key.startsWith("home.") ? "/" : "global";
}

function lit(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  return undefined;
}

export function scanFiles(files, root) {
  const fields = [], sections = [], collections = [], routes = [];
  const seen = new Map();
  for (const file of files) {
    const rel = relative(root, file).split(sep).join("/");
    const src = readFileSync(file, "utf8");
    const sf = ts.createSourceFile(rel, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const visit = (node) => {
      if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && ACCESSORS.has(node.expression.text)) {
        const name = node.expression.text;
        const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
        const a0 = lit(node.arguments[0]);
        if (a0 !== undefined) {
          const route = routeOf(rel, a0);
          if (name === "c") {
            const def = lit(node.arguments[1]) ?? "";
            let type = "text";
            const opts = node.arguments[2];
            if (opts && ts.isObjectLiteralExpression(opts)) {
              for (const p of opts.properties) {
                if (ts.isPropertyAssignment(p) && p.name.getText(sf) === "type") type = lit(p.initializer) ?? "text";
              }
            }
            const prev = seen.get(a0);
            if (prev !== undefined && prev !== def) throw new Error(`duplicate key "${a0}" with different defaults in ${rel}:${line}`);
            if (prev === undefined) { seen.set(a0, def); fields.push({ key: a0, default: def, type, route, file: rel, line }); }
          } else if (name === "section") {
            sections.push({ key: a0, route, file: rel, line });
          } else if (name === "collection") {
            collections.push({ name: a0, route, file: rel, line });
          } else if (name === "meta") {
            const obj = node.arguments[1];
            let title = "", description = "";
            if (obj && ts.isObjectLiteralExpression(obj)) {
              for (const p of obj.properties) {
                if (!ts.isPropertyAssignment(p)) continue;
                const k = p.name.getText(sf);
                if (k === "title") title = lit(p.initializer) ?? "";
                if (k === "description") description = lit(p.initializer) ?? "";
              }
            }
            routes.push({ route: a0, file: rel, title, description });
          }
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(sf);
  }
  /* Plain code-unit comparison, never localeCompare: ICU collation varies
     between Node builds, so the same source would sort two ways. Every
     comparator ends in a unique tie-break so the order is total and does not
     inherit the order files happened to be read in. */
  const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  const byRoute = (a, b) =>
    cmp(a.route, b.route) || a.line - b.line || cmp(a.file, b.file) || cmp(a.key ?? a.name, b.key ?? b.name);
  return {
    generatedAt: "",
    fields: fields.sort(byRoute),
    sections: sections.sort(byRoute),
    collections: collections.sort(byRoute),
    routes: routes.sort((a, b) => cmp(a.route, b.route) || cmp(a.file, b.file)),
  };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const files = [...walk(join(ROOT, "app")), ...walk(join(ROOT, "components"))];
  const manifest = scanFiles(files, ROOT);
  const body = JSON.stringify({ ...manifest, generatedAt: "build" }, null, 2) + "\n";
  if (process.argv.includes("--check")) {
    const current = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
    if (current !== body) {
      console.error("lib/content/manifest.json is stale. Run: npm run content:manifest");
      process.exit(1);
    }
    console.log(`manifest ok: ${manifest.fields.length} fields, ${manifest.sections.length} sections, ${manifest.collections.length} collections, ${manifest.routes.length} routes`);
  } else {
    writeFileSync(OUT, body);
    console.log(`wrote ${relative(ROOT, OUT)}: ${manifest.fields.length} fields`);
  }
}
