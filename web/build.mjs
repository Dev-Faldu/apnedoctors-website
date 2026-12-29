#!/usr/bin/env node
/* Builds apnedoctors.in: every page of the website, in the app's own look (Porcelain), into web/out/.

   No dependencies and no framework: each part of a page is a small function below (the bar, the footer, the a,
   riso icons, cards, the orbit, the drawn day, your rules, getting the app), and each page is made of them. Nothing is
   a photo; everything is drawn. The privacy notice, the Terms of use and the deletion page are the app's own words
   (Dev-Faldu/apnedoctors_app, site/, written by the app's WebPages and copied into public/): this takes what's inside
   their <main> and sets it in the site's page, word for word.

     node web/build.mjs          # then open web/out/index.html, or serve web/out
*/
import { mkdirSync, writeFileSync, readFileSync, cpSync, rmSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const OUT = path.join(HERE, "out");
const SITE = "https://apnedoctors.in";
const APK = "https://github.com/Dev-Faldu/apnedoctors_app/releases/latest/download/ApneDoctors.apk";
const RUN_BY = "Dev Faldu";
const PLACE = "Rajkot, Gujarat, India";
const MAIL = "dev.faldu@apnedoctors.in";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ---------------------------------------------------------------- the a */

/** The a, as on the app's icon (board AppIcon): the bowl and stem in the brand's colour, ink eyes that blink. */
const mark = (w = 30, cls = "") =>
  `<svg class="mark ${cls}" viewBox="168 66 140 124" width="${w}" height="${Math.round((w * 124) / 140)}" aria-hidden="true">` +
  `<g stroke="currentColor" stroke-width="16" stroke-linecap="round" fill="none"><circle cx="230" cy="130" r="45"/>` +
  `<path d="M275 86 V156 Q275 176 294 176"/></g><g class="lids"><circle class="eye" cx="214" cy="126" r="8"/>` +
  `<circle class="eye" cx="246" cy="126" r="8"/></g></svg>`;

/* ---------------------------------------------------------------- riso icons: an ink line over a pastel print */

const ICONS = {
  token: ["M5 9h14v10H5z", '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16M9 14.5h2"/>'],
  pill: ["M6 15l7-7a3.5 3.5 0 0 1 5 5l-7 7a3.5 3.5 0 0 1-5-5z", '<path d="M5 14l8-8a4 4 0 0 1 5.7 5.7l-8 8A4 4 0 0 1 5 14z"/><path d="M9 10l5 5"/>'],
  paper: ["M8 5h7l4 4v11H8z", '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'],
  fam: ["M5 11a4 4 0 1 1 8 0 4 4 0 0 1-8 0z", '<circle cx="9" cy="8" r="3.2"/><circle cx="17" cy="9.5" r="2.4"/><path d="M3.5 20c0-3.2 2.5-5.3 5.5-5.3s5.5 2.1 5.5 5.3M15 20c.3-2.4 1.7-3.8 3.6-3.8 1.7 0 2.8 1.1 3.2 2.8"/>'],
  sos: ["M7 6h3l2 5-2 1.5a11 11 0 0 0 4.5 4.5l1.5-2 5 2v2a2 2 0 0 1-2 2C11 21 5 15 5 8a2 2 0 0 1 2-2z", '<path d="M6 4h3l2 5-2 1.5a11 11 0 0 0 4.5 4.5L15 13l5 2v3a2 2 0 0 1-2 2A15 15 0 0 1 4 6a2 2 0 0 1 2-2z"/>'],
  her: ["M6 13a6 6 0 1 1 12 0 6 6 0 0 1-12 0z", '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="5" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="19" r="1" fill="currentColor"/><circle cx="5" cy="12" r="1" fill="currentColor"/>'],
  doctor: ["M6 5h6v6a3 3 0 0 1-6 0z", '<path d="M6 3v6a4 4 0 0 0 8 0V3"/><path d="M10 13v2a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="11" r="2"/>'],
  hospital: ["M6 8h13v12H6z", '<path d="M4 21V7l8-4 8 4v14M2 21h20"/><path d="M12 9v6M9 12h6"/>'],
  lab: ["M9 11h7l3 8H6z", '<path d="M9 3h6M10 3v6l-5 10a1.5 1.5 0 0 0 1.4 2h11.2a1.5 1.5 0 0 0 1.4-2l-5-10V3"/><path d="M7.5 15h9"/>'],
  pharmacy: ["M7 9h11v11H7z", '<rect x="6" y="7" width="12" height="14" rx="2.5"/><path d="M8 3h8v4H8zM12 11v6M9 14h6"/>'],
  scan: ["M7 7h11v11H7z", '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><circle cx="12" cy="12" r="3.5"/>'],
  home: ["M6 11l7-5 6 5v9H6z", '<path d="M3 11l9-7 9 7M5 9.5V20h14V9.5"/><path d="M10 20v-5h4v5"/>'],
  ambulance: ["M4 9h11v8H4z", '<path d="M2 16V7h12v9M14 10h4l4 4v2h-8"/><circle cx="6" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/><path d="M8 9.5v3M6.5 11h3"/>'],
  blood: ["M12 6c3 4 5 6.5 5 9a5 5 0 0 1-10 0c0-2.5 2-5 5-9z", '<path d="M12 3c3.5 4.5 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 2.5-6.5 6-11z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/>'],
  equipment: ["M6 12a6 6 0 1 1 12 0 6 6 0 0 1-12 0z", '<circle cx="10" cy="16" r="5"/><path d="M8 3h2l1 8h6l2 6M10 11h6"/>'],
  optician: ["M3 13a4 4 0 1 1 8 0 4 4 0 0 1-8 0z", '<circle cx="6.5" cy="14" r="3.5"/><circle cx="17.5" cy="14" r="3.5"/><path d="M10 14h4M3 13l2-6h3M21 13l-2-6h-3"/>'],
  shield: ["M6 7l6-2 6 2v5c0 4-3 6.5-6 8-3-1.5-6-4-6-8z", '<path d="M12 3l8 3v6c0 5-3.5 8-8 9.5C7.5 20 4 17 4 12V6z"/><path d="M9 12l2 2 4-4"/>'],
  globe: ["M5 12a7 7 0 1 1 14 0 7 7 0 0 1-14 0z", '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.5 3.5 5.5 3.5 8.5s-1 6-3.5 8.5c-2.5-2.5-3.5-5.5-3.5-8.5s1-6 3.5-8.5z"/>'],
  spark: ["M12 6l2 4 4 2-4 2-2 4-2-4-4-2 4-2z", '<path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/>'],
  lock: ["M7 11h11v9H7z", '<rect x="5" y="10" width="14" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>'],
  chat: ["M6 7h12v8H10l-4 3z", '<path d="M4 5h16v11h-9l-5 4v-4H4z"/><path d="M8 10h8M8 13h5"/>'],
  queue: ["M4 10h16v5H4z", '<circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/><path d="M7 12h3M14 12h3"/>'],
  day: ["M5 16a7 7 0 0 1 14 0z", '<path d="M3 17a9 9 0 0 1 18 0"/><circle cx="12" cy="8" r="2"/><path d="M2 20h20"/>'],
  brief: ["M6 7h12v12H6z", '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 10h8M8 14h5"/>'],
  pen: ["M6 16l9-9 3 3-9 9H6z", '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13 7l4 4"/>'],
  bed: ["M4 11h16v6H4z", '<path d="M3 6v13M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11" r="2"/>'],
  plane: ["M5 13l14-6-4 12-3-5z", '<path d="M3 11l18-7-6 17-3.5-7z"/><path d="M11.5 14L21 4"/>'],
};

const riso = (name, size = 24) => {
  const [print, line] = ICONS[name];
  return `<svg class="riso" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><path class="print" d="${print}" transform="translate(1.4 1.6)"/><g class="line">${line}</g></svg>`;
};
const tile = (name, tint, size = 26) => `<span class="tile t-${tint}" aria-hidden="true">${riso(name, size)}</span>`;

/* ---------------------------------------------------------------- parts */

const NAV = [
  ["/patients/", "For you"],
  ["/doctors/", "Doctors"],
  ["/partners/", "Partners"],
  ["/hospitals/", "Hospitals"],
  ["/safety/", "Safety"],
];

const chevron = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
const burger = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg>';

const bar = (here) => `<a class="skip" href="#main">Skip to the page</a>
<header class="top"><div class="wrap">
<a class="brand" href="/" aria-label="ApneDoctors, home">${mark(30)}<span>ApneDoctors</span></a>
<nav class="links" aria-label="Pages">${NAV.map(([h, t]) => `<a href="${h}"${h === here ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>
<a class="cap sm" href="/download/">Get the app</a>
<button class="menu-btn" type="button" aria-label="Menu" aria-expanded="false" aria-controls="menu">${burger}</button>
</div></header>
<nav class="sheet" id="menu" aria-label="Menu">${[...NAV, ["/download/", "Get the app"], ["/about/", "About"]].map(([h, t]) => `<a href="${h}">${t}${chevron}</a>`).join("")}</nav>`;

const foot = () => `<footer><div class="wrap">
<div class="cols">
<div><a class="brand" href="/" style="margin-bottom:12px">${mark(26)}<span>ApneDoctors</span></a><p style="margin:0">Health that feels like home.</p></div>
<div><h4>ApneDoctors</h4><a href="/patients/">For you and your family</a><a href="/doctors/">For doctors</a><a href="/partners/">For partners</a><a href="/hospitals/">For hospitals</a></div>
<div><h4>Trust</h4><a href="/safety/">Safety and privacy</a><a href="/privacy/">Privacy notice</a><a href="/terms/">Terms of use</a><a href="/delete-account/">Delete your account</a></div>
<div><h4>Company</h4><a href="/about/">About</a><a href="mailto:${MAIL}">${MAIL}</a><a href="/download/">Get the app</a></div>
</div>
<div class="legal-line"><span>ApneDoctors, run by ${RUN_BY}, ${PLACE}.</span><span>In an emergency, call <a href="tel:112">112</a>. To talk to someone, <a href="tel:14416">14416</a>.</span></div>
</div></footer>`;

const page = ({ url, title, description, here, body }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="ApneDoctors">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${SITE}${url}">
<meta name="theme-color" content="#FFFFFF" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0E0E10" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/PlusJakartaSans-ExtraBold.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="/assets/site.css">
</head>
<body>
${bar(here)}
<main id="main">
${body}
</main>
${foot()}
<script src="/assets/site.js" defer></script>
</body>
</html>
`;

const r = (i) => `style="--rd:${(i * 0.08).toFixed(2)}s"`;

/** One floating porcelain object: a card with its tile and two lines. */
const obj = ({ x, y, mx, my, icon, tint, b, sub, t = 7, d = 0, e = 0.5 }) =>
  `<div class="obj" style="--x:${x}%;--y:${y}%;--mx:${mx ?? Math.min(Math.max(x, 30), 70)}%;--my:${my ?? y}%"><div class="enter" style="--e:${e}s"><div class="card" style="--t:${t}s;--d:${d}s">${tile(icon, tint, 22)}<div><b>${esc(b)}</b><span class="sub">${esc(sub)}</span></div></div></div></div>`;

/** The a in its white disc on soft rings, a light going round, with porcelain objects drifting about it. */
const orbit = (objs, centre = mark(80)) => `<div class="orbit" aria-hidden="true">
<span class="ring" style="--inset:0%;--d:0s"></span><span class="ring" style="--inset:12%;--d:.8s"></span><span class="ring" style="--inset:24%;--d:1.6s"></span>
<span class="light"></span>
<div class="disc">${centre}</div>
${objs.map(obj).join("\n")}
</div>`;

/** A white card that floats: an icon tile, a title, a line. */
const card = (icon, tint, title, line, i = 0, href) => {
  const inner = `${tile(icon, tint)}<h3>${esc(title)}</h3><p>${esc(line)}</p>`;
  return href
    ? `<a class="card lift reveal" ${r(i)} href="${href}">${inner}</a>`
    : `<article class="card lift reveal" ${r(i)}>${inner}</article>`;
};

const head = (kicker, title, lede) =>
  `<div class="head reveal"><p class="kicker">${esc(kicker)}</p><h2>${esc(title)}</h2>${lede ? `<p class="lede">${esc(lede)}</p>` : ""}</div>`;

const ticks = (items) => `<ul class="ticks">${items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
const steps = (items) => `<ol class="steps">${items.map(([b, s]) => `<li><div><b>${esc(b)}</b><span>${esc(s)}</span></div></li>`).join("")}</ol>`;

/** Getting the app: Android's button only once a release exists (site.js asks GitHub), iPhone said as it is, and on
    a computer the QR code that opens the download page on a phone. */
const getApp = ({ qr = true } = {}) => `<div class="caps">
<a class="cap" data-apk hidden href="${APK}">Download for Android</a>
<span class="cap quiet" data-soon>Android: opens soon</span>
<span class="cap quiet">iPhone: coming later</span>
</div>
<p class="small muted" data-apk hidden style="margin:12px 0 0">Free. It isn’t on Google Play yet, so your phone may ask you to allow it. <a href="/download/">How to install</a></p>
${qr ? `<div class="qr" style="margin-top:22px"><img src="/assets/qr-download.svg" width="112" height="112" alt="QR code that opens apnedoctors.in/download"><p>On a computer? Scan this with your phone’s camera to get it there.</p></div>` : ""}`;

const getAppSection = () => `<section class="tight"><div class="wrap"><div class="card reveal" style="padding:clamp(24px,5vw,48px);border-radius:var(--r-hero)">
<div class="get"><div><p class="kicker"><span class="now-dot"></span>Free on Android</p><h2>Get ApneDoctors.</h2><p class="lede">Care and safety are free on every plan. SOS and the crisis numbers never need one.</p>${getApp({ qr: false })}</div>
<div class="qr" style="margin:0"><img src="/assets/qr-download.svg" width="112" height="112" alt="QR code that opens apnedoctors.in/download"><p>Scan with your phone’s camera to get it there.</p></div></div>
</div></div></section>`;

const crisis = () => `<section class="tight"><div class="wrap"><div class="crisis reveal">
<p>In an emergency, call 112. To talk to someone now, Tele-MANAS on 14416, any time.</p>
<div class="caps"><a class="cap sos" href="tel:112">Call 112</a><a class="cap white" href="tel:14416">Call 14416</a></div>
</div></div></section>`;

/** The day, drawn: one arc from waking to sleep (dawn peach, noon sky, dusk lilac under an ink line), the moments as
    beads: breakfast taken, lunch now, dinner later. */
const dayArt = () => `<svg class="dayart" viewBox="0 0 560 300" role="img" aria-label="Your day drawn as an arc: breakfast taken, lunch now, dinner later">
<defs><linearGradient id="sky" x1="0" x2="1"><stop offset="0" stop-color="var(--peach)"/><stop offset=".5" stop-color="var(--sky)"/><stop offset="1" stop-color="var(--lilac)"/></linearGradient></defs>
<path class="band" d="M40 250 A240 220 0 0 1 520 250" stroke="url(#sky)"/>
<path class="inkline" d="M40 250 A240 220 0 0 1 520 250"/>
<line x1="20" y1="270" x2="540" y2="270" stroke="var(--hairline)" stroke-width="2"/>
<circle class="bead mint" cx="105" cy="128" r="13"/><path d="M99 128l4 4 8-8" fill="none" stroke="var(--ink)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
<circle class="nowring" cx="280" cy="30" r="15"/><circle class="bead peach" cx="280" cy="30" r="15"/><circle cx="280" cy="30" r="4" fill="var(--brand)"/>
<circle class="bead lilac" cx="455" cy="128" r="13"/>
<text x="105" y="170" text-anchor="middle">Breakfast</text><text x="105" y="188" text-anchor="middle">Taken 8:30</text>
<text x="280" y="72" text-anchor="middle">Lunch · now</text>
<text x="455" y="170" text-anchor="middle">Dinner</text><text x="455" y="188" text-anchor="middle">8:30 pm</text>
<text x="40" y="294" text-anchor="middle">Wake</text><text x="520" y="294" text-anchor="middle">Sleep</text>
</svg>`;

/** Your rules, as the app's G10 card: written in your own voice, signed by ApneDoctors first. */
const rules = () => `<div class="card rules reveal" style="padding:28px">
<p class="kicker" style="letter-spacing:.08em;font-size:13px;margin:0">YOUR RULES</p>
<ol><li>My records are mine.</li><li>Ask me before anyone looks.</li><li>My data is never sold.</li><li>I can leave any time.</li></ol>
<div class="sign"><div><div class="line">${mark(32)}</div>WE KEEP THESE</div><div><div class="line"></div>YOUR YES</div></div>
</div>`;

/** Today's float stack: what needs you, in order, each with why. Drawn, not a screenshot. */
const brief = () => `<div style="display:grid;gap:14px;max-width:440px;margin:0 auto">
<div class="card reveal" style="--rd:0.00s;padding:18px;box-shadow:var(--shadow-lift)"><div style="display:flex;gap:14px;align-items:center">${tile("token", "sky", 22)}<div><b style="font-weight:800">Your 10:00 visit</b><p class="small">Be there by 9:45. 3 ahead of you.</p></div></div><p class="small" style="margin-top:12px;padding-top:10px;border-top:1px solid var(--hairline)">Why: your token is at 10:00.</p></div>
<div class="card reveal" style="--rd:0.08s;padding:18px;margin-left:18px"><div style="display:flex;gap:14px;align-items:center">${tile("pill", "mint", 22)}<div><b style="font-weight:800">Lunch, done</b><p class="small">Taken at 1:41 pm. <u>Undo</u></p></div></div></div>
<div class="card reveal" style="--rd:0.16s;padding:18px;margin-left:36px"><div style="display:flex;gap:14px;align-items:center">${tile("lab", "lilac", 22)}<div><b style="font-weight:800">Book the blood test?</b><p class="small">Your doctor asked for it.</p></div></div><div class="caps" style="margin-top:14px"><span class="cap sm">Yes</span><span class="cap sm white">Not now</span></div></div>
</div>`;

const kindsGrid = (kinds) => `<div class="kinds">${kinds.map(([icon, tint, name, line], i) => `<div class="card kind reveal" ${r(i)}><span class="medal t-${tint}">${riso(icon, 30)}</span><b>${esc(name)}</b>${line ? `<p class="small">${esc(line)}</p>` : ""}</div>`).join("")}</div>`;

const proBand = ({ pill, title, lede, items, cta }) => `<div class="band-pro reveal"><div class="ringset" aria-hidden="true"><span style="--inset:0"></span><span style="--inset:14%"></span><span style="--inset:28%"></span></div>
<span class="pill t-indigo">${esc(pill)}</span><h2 style="margin-top:16px">${esc(title)}</h2><p class="lede">${esc(lede)}</p>${ticks(items)}<div class="caps" style="margin-top:26px">${cta}</div></div>`;

const pageHero = ({ kicker, title, lede, caps, art }) => `<section class="hero"><div class="wrap">
<div><p class="kicker rise" ${r(0)}><span class="now-dot"></span>${esc(kicker)}</p><h1 class="rise" ${r(1)}>${title}</h1><p class="lede rise" ${r(2)}>${esc(lede)}</p><div class="rise" ${r(3)}>${caps}</div></div>
<div class="rise" ${r(2)}>${art}</div>
</div></section>`;

/* ---------------------------------------------------------------- pages */

const PARTNER_KINDS = [
  ["pharmacy", "mint", "Pharmacies", "Orders checked by your pharmacist exactly as the doctor signed, never above MRP."],
  ["lab", "sky", "Labs", "Your own tests and prices, results from your machines, critical values told at once."],
  ["scan", "lilac", "Scan centres", "Rooms and studies, Form F signed before the report. No field for a baby’s sex."],
  ["home", "peach", "Home care", "A person places who goes. The nurse shows a code at the door."],
  ["ambulance", "blush", "Ambulances", "Requests within 30 km, with 112 and 108 always first."],
  ["blood", "rose", "Blood centres", "Your own cross-match decides. Bags kept as printed."],
  ["equipment", "champagne", "Equipment", "An item goes out only after its cleaning is recorded."],
  ["optician", "indigo", "Opticians", "The power copied exactly as the eye doctor wrote it."],
];

const home = () => page({
  url: "/",
  title: "ApneDoctors · Health that feels like home",
  description: "Find a verified doctor, book a token and keep your family’s care in one place. Your medicines become your day.",
  here: "/",
  body: `<section class="hero"><div class="wrap">
<div>
<p class="kicker rise" ${r(0)}><span class="now-dot"></span>For you and your family</p>
<h1 class="rise" ${r(1)}>Health that<br>feels like<br><span class="roll" data-words='["home.","your people.","a deep breath.","you."]'><span class="word">home.</span></span></h1>
<p class="lede rise" ${r(2)}>Find a verified doctor and get a token. Your prescription becomes your day. Your reports stay exactly as they’re printed.</p>
<div class="rise" ${r(3)}>${getApp()}</div>
</div>
<div class="rise" ${r(2)}>${orbit([
    { x: 20, y: 16, icon: "token", tint: "sky", b: "Token 14", sub: "3 ahead of you", t: 7, d: 0, e: 0.6 },
    { x: 80, y: 24, icon: "pill", tint: "mint", b: "Taken", sub: "8:30 am", t: 8, d: 1.2, e: 0.75 },
    { x: 84, y: 76, icon: "fam", tint: "blush", b: "Mumma", sub: "I’m okay · 9:12 am", t: 6.5, d: 0.6, e: 0.9 },
    { x: 18, y: 82, icon: "paper", tint: "plain", b: "Report", sub: "As printed by the lab", t: 7.5, d: 2, e: 1.05 },
  ])}</div>
</div></section>

<section class="rule"><div class="wrap grid two" style="align-items:center;gap:48px">
<div>${head("One assistant for your whole family", "It comes to you first.", "Today puts what needs you at the top and says why. Anything that matters waits for your yes.")}
${ticks(["Before you ask: your visit, your doses, a test your doctor asked for.", "Reminders at your own meal times, and never a medicine’s name on the lock screen.", "Booking, sharing or messaging a doctor waits for your yes. You see everything it did, with Undo."])}</div>
<div>${brief()}</div>
</div></section>

<section><div class="wrap">
${head("Everything in one place", "Your care, start to finish.")}
<div class="grid">
${card("token", "sky", "Book a doctor", "Say what’s wrong in your words, pick a verified doctor and follow your place in the queue, live.", 0, "/patients/#book")}
${card("day", "peach", "Your medicines, your day", "Each medicine at its time, as your doctor wrote it. Taken in one tap, with Undo.", 1, "/patients/#medicines")}
${card("paper", "mint", "Your records", "Reports and papers kept as printed, with the lab’s own range. Vaccines and readings too.", 2, "/patients/#records")}
${card("fam", "blush", "Fam", "The people you choose see only what you allow, and you see who looked.", 3, "/patients/#fam")}
${card("her", "rose", "Her space", "Your rhythm from your own logs. Only you can see it.", 4, "/patients/#her")}
${card("sos", "lilac", "SOS", "112 one tap away, with your medical ID and the people to call.", 5, "/safety/")}
</div></div></section>

<section class="rule"><div class="wrap grid two" style="align-items:center;gap:48px">
<div class="reveal">${dayArt()}</div>
<div>${head("Medicines", "Your prescription becomes your day.", "Your doctor signs it, and each medicine lands at your own breakfast, lunch and dinner.")}
${ticks(["Every medicine and dose is your doctor’s. ApneDoctors writes none of them.", "Missed one? Your doctor’s own note, or your pharmacist can tell you.", "Two weeks of doses, shared with your doctor when you choose."])}</div>
</div></section>

<section><div class="wrap grid two" style="align-items:center;gap:48px">
<div>${head("Your records are yours", "Signed by us first.", "You agree to your rules once. We keep them every day.")}
${ticks(["Kept in India, on servers in Mumbai.", "No ads. Nothing sold. Nobody under 18 is tracked.", "Every doctor who opens your page is in your Who looked.", "Delete everything, any time."])}
<div class="caps" style="margin-top:26px"><a class="cap white" href="/safety/">How we keep you safe${chevron}</a></div></div>
<div>${rules()}</div>
</div></section>

<section class="rule"><div class="wrap">
${proBand({
    pill: "ApneDoctors Pro",
    title: "Built for doctors.",
    lede: "Your whole practice on your phone. Verified by a person, never ranked by who pays.",
    items: ["Your day in the order you meet them: call in, seen, didn’t come.", "The pad: every medicine and dose is yours, read back to the patient in plain words.", "Follow-ups, letters and messages on your own terms."],
    cta: `<a class="cap" href="/doctors/">For doctors</a><a class="cap white" href="/partners/">For partners</a><a class="cap white" href="/hospitals/">For hospitals</a>`,
  })}
</div></section>

${getAppSection()}
${crisis()}`,
});

const patients = () => page({
  url: "/patients/",
  title: "For you and your family · ApneDoctors",
  description: "Book a verified doctor, follow your place live, get your medicines on your day and keep your records as printed.",
  here: "/patients/",
  body: `${pageHero({
    kicker: "For you and your family",
    title: "Care that keeps<br>up with you.",
    lede: "From feeling unwell to feeling better: the doctor, the visit, your medicines and your records, in one app.",
    caps: getApp(),
    art: orbit([
      { x: 22, y: 18, icon: "queue", tint: "sky", b: "You’re next", sub: "About 6 min", e: 0.5 },
      { x: 80, y: 30, icon: "day", tint: "peach", b: "Dinner", sub: "8:30 pm", t: 8, d: 1, e: 0.7 },
      { x: 74, y: 82, icon: "paper", tint: "mint", b: "Haemoglobin", sub: "As printed", t: 6.5, d: 0.5, e: 0.9 },
    ]),
  })}
<section id="book" class="rule"><div class="wrap grid two" style="gap:48px">
<div>${head("Book a doctor", "The right doctor, in your words.", "No forms. Say what’s wrong; we never name a condition.")}</div>
<div>${steps([
    ["Which kind of doctor", "Type it the way you’d say it. Crisis words get the right numbers first."],
    ["Places near you", "By the shortest wait or nearest, never by who pays. Your location stays on your phone."],
    ["Your token", "A numbered time with a verified doctor. Booking is ₹0; you pay at the desk."],
    ["The day of your visit", "Your place in the queue, live. Check in with the desk’s code. Your turn, then the room."],
  ])}</div></div></section>

<section id="medicines"><div class="wrap grid two" style="gap:48px;align-items:center">
<div class="reveal">${dayArt()}</div>
<div>${head("Your medicines", "Your day, not a list.", "Your prescription arrives in your doctor’s words and lands at your own meal times.")}
${ticks(["Taken in one tap, with Undo. Later when you need it.", "Doses in steps, drops with their gap, injection spots in turn, only as your doctor wrote them.", "Large type when you want it, never under 150%."])}</div></div></section>

<section id="records" class="rule"><div class="wrap">
${head("Your records", "Kept exactly as printed.", "We copy, we never interpret.")}
<div class="grid four">
${card("paper", "mint", "Every paper", "Add a report with its photos. Values with the lab’s own range and mark.", 0)}
${card("queue", "sky", "One test over the years", "The same test, the same unit, each value over its own lab’s range.", 1)}
${card("shield", "lilac", "Vaccines and readings", "As your doctor set them, and readings as you measured them. No verdicts.", 2)}
${card("chat", "peach", "Letters and plans", "Signed by your doctor, shared only by you, as a real PDF.", 3)}
</div></div></section>

<section id="fam"><div class="wrap grid two" style="gap:48px">
<div>${head("Fam", "Look out for each other.", "Two kinds of people, kept apart everywhere.")}</div>
<div class="grid" style="grid-template-columns:1fr">
${card("fam", "blush", "Someone with their own account", "They share by their own choice, and every look is in their Who looked. “I’m okay” in one tap.", 0)}
${card("home", "peach", "Someone you manage", "A child or a parent in your account. You keep their day, visits and records, through you.", 1)}
</div></div></section>

<section id="her" class="rule"><div class="wrap grid two" style="gap:48px;align-items:center">
<div>${head("Her space", "Only yours.", "For women, kept private in your account.")}
${ticks(["Your rhythm learned only from your own logs. Never “late”.", "Ask a woman doctor anonymously.", "Your safe circle: 181, 112 and 14416, one tap each."])}</div>
<div class="reveal">${orbit([{ x: 76, y: 22, icon: "her", tint: "rose", b: "Day 13", sub: "Yours only", e: 0.5 }], `<span class="medal t-rose" style="width:62%;height:62%">${riso("her", 52)}</span>`)}</div>
</div></section>

<section id="abroad"><div class="wrap">
${proBand({
    pill: "Care in India, from abroad",
    title: "Coming to India for care?",
    lede: "For adults who live outside India: one case, a named case manager, and hospitals you choose.",
    items: ["Every quote complete: the doctor, the dates, each line with its price, and both of our fees written on it.", "Quotes shown in the order they arrived, never by price or by who pays us.", "We never say what treatment you need. Your own doctor does."],
    cta: getApp({ qr: false }),
  })}
</div></section>
${getAppSection()}
${crisis()}`,
});

const doctors = () => page({
  url: "/doctors/",
  title: "For doctors · ApneDoctors Pro",
  description: "Your whole practice on your phone: your day, the pad, follow-ups, letters and the network. Verified by a person.",
  here: "/doctors/",
  body: `${pageHero({
    kicker: "ApneDoctors Pro",
    title: "Your practice,<br>in your pocket.",
    lede: "Verified by a person. Never ranked by who pays. Every medicine and dose is yours, and only yours.",
    caps: `<div class="caps"><a class="cap" href="/download/">Get the app</a><span class="cap quiet">Then tap Join here</span></div>`,
    art: orbit([
      { x: 22, y: 18, icon: "queue", tint: "indigo", b: "14 today", sub: "3 waiting", e: 0.5 },
      { x: 80, y: 30, icon: "pen", tint: "lilac", b: "Signed", sub: "Sent to Meera", t: 8, d: 1, e: 0.7 },
      { x: 74, y: 82, icon: "chat", tint: "sky", b: "Follow-up", sub: "Better today", t: 6.5, d: 0.5, e: 0.9 },
    ], `<span class="medal t-indigo" style="width:62%;height:62%">${riso("doctor", 52)}</span>`),
  })}
<section class="rule"><div class="wrap">
${head("Your day", "Everything a consult needs.")}
<div class="grid">
${card("queue", "indigo", "Today", "Tokens in the order you meet them. Call in, seen, didn’t come. Pause new bookings when you need to.", 0)}
${card("brief", "sky", "The brief", "What they shared today, in their words, and how they were the day after your last visit.", 1)}
${card("pen", "lilac", "The pad", "Your medicines, read back in plain words. Allergies checked against what they told you. Signed once.", 2)}
${card("chat", "peach", "After the visit", "Next-morning check-ins, letters with every judgement left for you to write, messages on your terms.", 3)}
${card("fam", "mint", "The network", "Verified doctors and partners. Refer a patient only with their yes.", 4)}
${card("spark", "champagne", "Specialty tools", "Growth on WHO’s own tables, a pregnancy line, reviews due, and more for your specialty.", 5)}
</div></div></section>
<section><div class="wrap grid two" style="gap:48px">
<div>${head("Joining", "A person checks every doctor.", "Your council registration, your papers and a selfie, checked by a person at ApneDoctors.")}</div>
<div>${steps([
    ["Get the app", "Open it and tap Join here, then pick doctor."],
    ["Your registration", "Your council, number and year, and your specialty from your degree."],
    ["Your papers", "Your certificate and a photo ID, kept private."],
    ["A person checks", "Then patients can book you. Pro adds more for ₹499 a month when paying switches on."],
  ])}</div></div></section>
${crisis()}`,
});

const partners = () => page({
  url: "/partners/",
  title: "For partners · ApneDoctors",
  description: "Pharmacies, labs, scan centres, home care, ambulances, blood centres, equipment and opticians, run from the phone.",
  here: "/partners/",
  body: `${pageHero({
    kicker: "For partners",
    title: "Run your place<br>from the phone.",
    lede: "Your team by phone number, each role seeing only its part. Your licences tracked. Nobody pays for a place.",
    caps: `<div class="caps"><a class="cap" href="/download/">Get the app</a><span class="cap quiet">Then tap Join here</span></div>`,
    art: orbit([
      { x: 22, y: 18, icon: "pharmacy", tint: "mint", b: "Order checked", sub: "As the doctor signed", e: 0.5 },
      { x: 80, y: 30, icon: "lab", tint: "sky", b: "Results in", sub: "From your machine", t: 8, d: 1, e: 0.7 },
      { x: 72, y: 84, icon: "shield", tint: "champagne", b: "Licence", sub: "Valid till Mar 2028", t: 6.5, d: 0.5, e: 0.9 },
    ], `<span class="medal t-champagne" style="width:62%;height:62%">${riso("spark", 52)}</span>`),
  })}
<section class="rule"><div class="wrap">
${head("Every kind of partner", "Built for how you really work.")}
${kindsGrid(PARTNER_KINDS)}
</div></section>
<section><div class="wrap grid two" style="gap:48px">
<div>${head("Your team", "One phone number, one role.", "An owner invites by phone. A code works only from that number, for 7 days.")}</div>
<div>${ticks(["A delivery rider never sees a prescription. A collector never sees results.", "Licences come with their dates, and you’re told 90, 30 and 7 days before one runs out.", "Listed by name and by what you do, never by who pays."])}</div>
</div></section>
${crisis()}`,
});

const hospitals = () => page({
  url: "/hospitals/",
  title: "For hospitals · ApneDoctors OS",
  description: "ApneDoctors OS: your hospital on the phone. Beds, OPD, wards, the ER, billing and claims, each role seeing only its part.",
  here: "/hospitals/",
  body: `${pageHero({
    kicker: "ApneDoctors OS",
    title: "Your hospital,<br>on the phone.",
    lede: "No PC, no server room. Every role signs in by phone and sees only its part. ₹499 a bed a month.",
    caps: `<div class="caps"><a class="cap" href="mailto:${MAIL}?subject=ApneDoctors%20OS">Talk to us</a><a class="cap white" href="/download/">Get the app</a></div>`,
    art: orbit([
      { x: 22, y: 18, icon: "bed", tint: "sky", b: "Ward 2, bed 4", sub: "Home by noon", e: 0.5 },
      { x: 80, y: 30, icon: "ambulance", tint: "blush", b: "On the way", sub: "Due in 12 min", t: 8, d: 1, e: 0.7 },
      { x: 74, y: 82, icon: "queue", tint: "mint", b: "OPD", sub: "Token 22 called", t: 6.5, d: 0.5, e: 0.9 },
    ], `<span class="medal t-sky" style="width:62%;height:62%">${riso("hospital", 52)}</span>`),
  })}
<section class="rule"><div class="wrap">
${head("The whole day", "Every desk, one record.")}
<div class="grid">
${card("bed", "sky", "Beds and the way home", "Admissions to a free bed, what holds each discharge and whose it is to clear.", 0)}
${card("queue", "mint", "OPD", "Tokens from the desk, each doctor’s own queue, a move only with the patient’s yes and the other doctor’s.", 1)}
${card("brief", "lilac", "Wards", "Vitals as taken, NEWS2 as published, doses ticked as given, the handover signed by the nurse.", 2)}
${card("ambulance", "blush", "The ER", "Your board, and ambulances telling you they’re on the way with the crew’s note.", 3)}
${card("paper", "peach", "Billing and claims", "One running bill a stay, claims with the insurer’s papers, stores and the NDPS register.", 4)}
${card("lock", "champagne", "Who looked", "Every open of an admission kept, never changed. Nothing reaches a patient’s account without their yes.", 5)}
</div></div></section>
${crisis()}`,
});

const safety = () => page({
  url: "/safety/",
  title: "Safety and privacy · ApneDoctors",
  description: "ApneDoctors never diagnoses or suggests medicines. Crisis numbers first, your rules, kept in India, nothing sold.",
  here: "/safety/",
  body: `${pageHero({
    kicker: "Safety and privacy",
    title: "Safe by design.",
    lede: "ApneDoctors never diagnoses, names a condition or suggests a medicine. Only verified doctors do.",
    caps: `<div class="caps"><a class="cap sos" href="tel:112">Call 112</a><a class="cap white" href="tel:14416">Tele-MANAS 14416</a></div>`,
    art: rules(),
  })}
<section class="rule"><div class="wrap">
${head("When it’s hard", "Help comes first.", "Crisis words are caught before anything else answers, anywhere in the app.")}
<div class="grid four">
${card("sos", "blush", "112", "Any emergency. One tap from every screen, with your medical ID.", 0)}
${card("chat", "lilac", "Tele-MANAS 14416", "To talk to someone, any time, free.", 1)}
${card("shield", "sky", "1098 and 181", "Childline, and the women’s helpline.", 2)}
${card("lock", "peach", "1930", "Cyber crime, including sextortion.", 3)}
</div></div></section>
<section><div class="wrap grid two" style="gap:48px">
<div>${head("Your data", "Yours, in India.")}</div>
<div>${ticks([
    "Kept on servers in Mumbai. Every table locked to you by the database itself.",
    "No ads, nothing sold, nobody under 18 tracked.",
    "Nothing about you moves between people without your yes. Patients never talk to other patients.",
    "Ages 13 and up. 13 to 17 need a parent’s okay first.",
    "Delete your account any time: it’s locked at once and erased 30 days later.",
    `The grievance officer answers within 24 hours: ${MAIL}.`,
  ])}
<div class="caps" style="margin-top:26px"><a class="cap white" href="/privacy/">Privacy notice${chevron}</a><a class="cap white" href="/terms/">Terms of use${chevron}</a></div></div>
</div></section>`,
});

const download = () => page({
  url: "/download/",
  title: "Get ApneDoctors",
  description: "Get the ApneDoctors app for Android, free, and how to install it.",
  here: "/download/",
  body: `${pageHero({
    kicker: "Free on Android",
    title: "Get ApneDoctors.",
    lede: "Care and safety are free on every plan.",
    caps: getApp(),
    art: orbit([
      { x: 24, y: 20, icon: "spark", tint: "lilac", b: "All set", sub: "Your day is ready", e: 0.5 },
      { x: 78, y: 78, icon: "shield", tint: "mint", b: "Your rules", sub: "Signed", t: 8, d: 1, e: 0.7 },
    ]),
  })}
<section class="rule"><div class="wrap grid two" style="gap:48px">
<div>${head("On Android", "Three steps.")}</div>
<div>${steps([
    ["Download", "Open this page on your Android phone and tap Download for Android."],
    ["Allow it", "Open ApneDoctors.apk. If your phone asks, allow your browser to install apps."],
    ["Sign in", "Open ApneDoctors and sign in."],
  ])}
<p class="small muted" style="margin-top:20px">It isn’t on Google Play yet, so your phone may say it’s from an unknown source. Download it only from this page.</p></div>
</div></section>
<section><div class="wrap grid two" style="gap:48px">
<div>${head("On iPhone", "Coming later.", "ApneDoctors comes to the App Store later. This page will say so the day it does.")}</div>
</div></section>
${crisis()}`,
});

const about = () => page({
  url: "/about/",
  title: "About · ApneDoctors",
  description: "ApneDoctors is a care app for India, for you and your family. Run by Dev Faldu, Rajkot, Gujarat.",
  here: "/about/",
  body: `${pageHero({
    kicker: "About",
    title: "Health that feels<br>like home.",
    lede: "ApneDoctors is a care app for India: feel unwell, find a doctor, get better, and keep it all, for you and your family.",
    caps: `<div class="caps"><a class="cap" href="mailto:${MAIL}">Write to us</a><a class="cap white" href="/download/">Get the app</a></div>`,
    art: orbit([]),
  })}
<section id="contact" class="rule"><div class="wrap grid two" style="gap:48px">
<div>${head("Who we are", "Run from Rajkot.")}</div>
<div>${ticks([`ApneDoctors is run by ${RUN_BY}, ${PLACE}.`, `Write to ${MAIL}. The grievance officer is ${RUN_BY}; we answer within 24 hours and settle within 15 days.`, "Doctors, pharmacies, labs and hospitals: join from the app."])}</div>
</div></section>
${crisis()}`,
});

/** The app's own legal pages, word for word, in the site's page. */
const legal = (file, url, here) => {
  const src = readFileSync(path.join(ROOT, "public", file), "utf8");
  const title = (src.match(/<title>([^<]*)<\/title>/) || [])[1] || "ApneDoctors";
  const description = (src.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "";
  const inner = src.split("<main>")[1].split("</main>")[0];
  return page({ url, title: title.replace(/&amp;/g, "&"), description, here, body: `<div class="wrap"><article class="prose">${inner}</article></div>` }).replace(
    /href="(terms|privacy|delete-account)\.html"/g,
    'href="/$1/"',
  );
};

const notFound = () => page({
  url: "/404",
  title: "That page isn’t here · ApneDoctors",
  description: "That page isn’t here.",
  here: "",
  body: `${pageHero({
    kicker: "Nothing changed",
    title: "That page<br>isn’t here.",
    lede: "It may have moved. Start again from the front page.",
    caps: `<div class="caps"><a class="cap" href="/">Go to ApneDoctors</a><a class="cap white" href="/download/">Get the app</a></div>`,
    art: orbit([]),
  })}`,
});

/* ---------------------------------------------------------------- write */

const PAGES = [
  ["index.html", home],
  ["patients/index.html", patients],
  ["doctors/index.html", doctors],
  ["partners/index.html", partners],
  ["hospitals/index.html", hospitals],
  ["safety/index.html", safety],
  ["download/index.html", download],
  ["about/index.html", about],
  ["privacy/index.html", () => legal("privacy.html", "/privacy/", "")],
  ["terms/index.html", () => legal("terms.html", "/terms/", "")],
  ["delete-account/index.html", () => legal("delete-account.html", "/delete-account/", "")],
  ["404.html", notFound],
];

if (existsSync(OUT)) rmSync(OUT, { recursive: true });
mkdirSync(path.join(OUT, "assets"), { recursive: true });
cpSync(path.join(HERE, "assets"), path.join(OUT, "assets"), { recursive: true });
cpSync(path.join(HERE, "site.css"), path.join(OUT, "assets/site.css"));
cpSync(path.join(HERE, "site.js"), path.join(OUT, "assets/site.js"));
writeFileSync(
  path.join(OUT, "icon.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#FFFFFF"/><g transform="translate(6.4 9.6) scale(.37)"><g stroke="#C8302B" stroke-width="16" stroke-linecap="round" fill="none" transform="translate(-168 -66)"><circle cx="230" cy="130" r="45"/><path d="M275 86 V156 Q275 176 294 176"/></g><g fill="#1C1C1E" transform="translate(-168 -66)"><circle cx="214" cy="126" r="8"/><circle cx="246" cy="126" r="8"/></g></g></svg>`,
);
const urls = [];
for (const [file, make] of PAGES) {
  const at = path.join(OUT, file);
  mkdirSync(path.dirname(at), { recursive: true });
  writeFileSync(at, make());
  if (file !== "404.html") urls.push(`${SITE}/${file.replace(/index\.html$/, "")}`);
}
// The old site installed a service worker that kept its pages; this one removes itself and those copies, so anyone who
// visited before sees the new site.
writeFileSync(
  path.join(OUT, "sw.js"),
  `self.addEventListener("install", () => self.skipWaiting());\nself.addEventListener("activate", (e) => e.waitUntil((async () => {\n  for (const k of await caches.keys()) await caches.delete(k);\n  await self.registration.unregister();\n  for (const c of await self.clients.matchAll({ type: "window" })) c.navigate(c.url);\n})()));\n`,
);
writeFileSync(path.join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(
  path.join(OUT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`,
);
console.log(`Built ${PAGES.length} pages into web/out.`);
