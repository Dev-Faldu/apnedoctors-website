# Deploying apnedoctors.in

The site is fully prerendered — 29 static HTML routes, no server runtime. That
is deliberate: it can be served from a CDN edge, cached hard, rolled back
instantly, and it cannot go down because a Node process died.

---

## The pipeline

```
  git push  →  CI (types, build, links, encoding)  →  preview URL
                                                        │
                                              merge to main
                                                        │
                                          production  →  apnedoctors.in
```

Nothing reaches the domain that has not passed `npm run check`.

---

## One-time setup

### 1. Push the repository

```bash
gh repo create apnedoctors/website --private --source=. --push
# or: git remote add origin <url> && git push -u origin main
```

CI (`.github/workflows/ci.yml`) runs on every push and pull request.

### 2. Connect the host

**Vercel** (recommended — it is the reference host for Next.js):

```bash
npx vercel link      # connect this directory to a project
npx vercel --prod    # first production deploy
```

Or import the repo at vercel.com and it will detect the framework, use
`vercel.json`, and deploy on every push automatically.

**Cloudflare Pages** works identically: build `npm run build`, output `out`.

**GoDaddy cPanel / any shared host** — if you want to stay on GoDaddy hosting:

```bash
npm run build
npm run package        # → apnedoctors-site.zip
```

Upload the zip in cPanel → File Manager → `public_html`, extract, delete the
zip and GoDaddy's placeholder `index.html`, then turn on AutoSSL. The
`.htaccess` in the archive handles the HTTPS redirect, the `www` → apex
redirect, the 404 page, caching and gzip.

This path has no CI, no preview deploys and no instant rollback, so prefer it
only if you are committed to GoDaddy hosting.

### 3. Point the domain

In **GoDaddy → Domain → DNS**, whichever host you chose:

| Type  | Name | Value                  | TTL   |
| ----- | ---- | ---------------------- | ----- |
| A     | `@`  | `76.76.21.21`          | 600   |
| CNAME | `www`| `cname.vercel-dns.com` | 600   |

Then add `apnedoctors.in` and `www.apnedoctors.in` in the host's domain
settings. HTTPS is issued automatically once DNS resolves — usually minutes,
occasionally up to 48 hours.

Set `apnedoctors.in` (no `www`) as primary; `vercel.json` and `.htaccess` both
redirect `www` to it so one canonical host is served.

---

## Every deploy after that

```bash
git checkout -b some-change
# …edit…
npm run check          # types + build + link/encoding check
git commit -am "…" && git push
```

Open a pull request → CI runs → a preview URL appears on the PR. Review the
preview, merge, production updates.

---

## Commands

| Command           | What it does                                              |
| ----------------- | --------------------------------------------------------- |
| `npm run dev`     | Dev server on :4310                                        |
| `npm run build`   | Static export to `out/`                                    |
| `npm run preview` | Serves `out/` on :4399 exactly as a static host would       |
| `npm run check`   | Typecheck + build + link, encoding and metadata check       |
| `npm run package` | Zips `out/` for upload-based hosts                          |

Always review with `npm run preview`, not `npm run dev` — the dev server
resolves routes differently and hides trailing-slash problems.

---

## What CI checks

`scripts/check-links.mjs` fails the build on:

- an internal link pointing at a page that does not exist
- mojibake in the output (an encoding round trip once turned every em-dash
  into `â€”` and shipped through an otherwise green build)
- a page missing `<title>` or a meta description

---

## Rollback

Vercel keeps every deploy. Promote a previous one from the dashboard, or:

```bash
npx vercel rollback
```

It is atomic — traffic moves the moment it completes. On shared hosting there
is no rollback; keep the previous zip.

---

## After the first deploy

- [ ] `https://apnedoctors.in` serves, `www` redirects to it
- [ ] `https://apnedoctors.in/sitemap.xml` and `/robots.txt` resolve
- [ ] Paste the URL into WhatsApp or Slack — the OG card should render
- [ ] Submit the sitemap in Google Search Console
- [ ] Run Lighthouse; the site should be near-perfect on performance and
      accessibility because it is static and has no third-party scripts
- [ ] Load a page, go offline, reload — the offline shell should hold

---

## Notes

- **Caching.** `_next/static` is content-hashed and cached for a year;
  HTML always revalidates, so a deploy is visible immediately. `sw.js` is
  never cached — otherwise a service worker update could never ship.
- **Security headers** are set in `vercel.json` (and mirrored in `.htaccess`),
  including a CSP. The CSP allows inline styles and scripts because Next
  inlines both; tighten it with nonces if that requirement ever appears.
- **No third-party scripts.** No analytics, tags or fonts are loaded from
  another origin. Adding any means updating `connect-src`/`script-src` in the
  CSP.
- **If the site ever needs a server** (a real form endpoint, authentication,
  an API), remove `output: "export"` and `trailingSlash` from
  `next.config.mjs` and redeploy. Everything else keeps working; the shared
  hosting path stops being an option at that point.
