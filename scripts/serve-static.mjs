#!/usr/bin/env node
/* Serves the exported ./out folder the way a static host would, so what you
   review locally is what the domain will serve. Directory requests resolve to
   index.html; anything unknown returns 404.html.

   Usage: npm run preview */

import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";

const ROOT = process.argv[2] ?? "out";
const PORT = Number(process.argv[3] ?? 4399);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
};

createServer(async (req, res) => {
  const url = decodeURIComponent((req.url ?? "/").split("?")[0]);
  let file = join(ROOT, normalize(url).replace(/^(\.\.[/\\])+/, ""));

  try {
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
  } catch {
    /* fall through to the 404 below */
  }

  try {
    const body = await readFile(file);
    // the generated OG image has no extension; mirror what the hosts are told
    const type = file.endsWith("opengraph-image")
      ? "image/png"
      : (TYPES[extname(file)] ?? "application/octet-stream");
    res.writeHead(200, { "content-type": type });
    res.end(body);
  } catch {
    try {
      const nf = await readFile(join(ROOT, "404.html"));
      res.writeHead(404, { "content-type": "text/html; charset=utf-8" });
      res.end(nf);
    } catch {
      res.writeHead(404, { "content-type": "text/plain" });
      res.end("not found");
    }
  }
}).listen(PORT, () => {
  console.log(`Serving ${ROOT}/ at http://localhost:${PORT}`);
});
