#!/usr/bin/env node
/* Zips the exported site for hosts that take an upload rather than a git push
   (GoDaddy cPanel, most shared hosting). Includes dotfiles, which matters —
   .htaccess is what gives Apache the HTTPS redirect, 404 page and caching.

   Usage: npm run package */

import { createWriteStream, existsSync, readdirSync, statSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { deflateRawSync, crc32 } from "node:zlib";

const ROOT = "out";
const OUT = "apnedoctors-site.zip";

if (!existsSync(ROOT)) {
  console.error('No "out" directory. Run `npm run build` first.');
  process.exit(1);
}

function walk(dir, acc = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, acc);
    else acc.push(p);
  }
  return acc;
}

const files = walk(ROOT);
const chunks = [];
const central = [];
let offset = 0;

const dosTime = () => {
  // fixed timestamp keeps the archive byte-stable between builds
  return { time: 0, date: 0x2821 }; // 2000-01-01
};

for (const file of files) {
  const name = relative(ROOT, file).split(sep).join("/");
  const data = readFileSync(file);
  const compressed = deflateRawSync(data, { level: 9 });
  const crc = crc32(data);
  const { time, date } = dosTime();
  const nameBuf = Buffer.from(name, "utf8");

  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(0x800, 6); // utf-8 names
  local.writeUInt16LE(8, 8); // deflate
  local.writeUInt16LE(time, 10);
  local.writeUInt16LE(date, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(compressed.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(nameBuf.length, 26);
  local.writeUInt16LE(0, 28);

  chunks.push(local, nameBuf, compressed);

  const cen = Buffer.alloc(46);
  cen.writeUInt32LE(0x02014b50, 0);
  cen.writeUInt16LE(20, 4);
  cen.writeUInt16LE(20, 6);
  cen.writeUInt16LE(0x800, 8);
  cen.writeUInt16LE(8, 10);
  cen.writeUInt16LE(time, 12);
  cen.writeUInt16LE(date, 14);
  cen.writeUInt32LE(crc, 16);
  cen.writeUInt32LE(compressed.length, 20);
  cen.writeUInt32LE(data.length, 24);
  cen.writeUInt16LE(nameBuf.length, 28);
  cen.writeUInt32LE(0, 38);
  cen.writeUInt32LE(offset, 42);
  central.push(cen, nameBuf);

  offset += local.length + nameBuf.length + compressed.length;
}

const centralBuf = Buffer.concat(central);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(files.length, 8);
end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(centralBuf.length, 12);
end.writeUInt32LE(offset, 16);

const stream = createWriteStream(OUT);
stream.write(Buffer.concat([...chunks, centralBuf, end]));
stream.end();

stream.on("close", () => {
  const mb = (statSync(OUT).size / 1024 / 1024).toFixed(2);
  console.log(`${OUT} — ${files.length} files, ${mb} MB`);
  console.log("Upload to public_html and extract. .htaccess is included.");
});
