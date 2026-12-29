# apnedoctors.in

The website, in the app's own look (Porcelain). This folder is what Vercel builds and serves (`vercel.json`:
`node web/build.mjs` into `web/out`). The Next.js app in `src/` is the old site and is no longer deployed.

```bash
node web/build.mjs        # writes every page into web/out
```

- `build.mjs`: every part of a page (the bar, the footer, the a, riso icons, cards, the orbit, the drawn day, your
  rules, getting the app) and every page. Nothing is a photo; everything is drawn.
- `site.css`, `site.js`: the look and the motion, day and night; reduced motion stops everything. The only request is
  GitHub's list of releases, to show the Android button once a release exists.
- The privacy notice, the Terms and the deletion page are the app's own words: `public/privacy.html`, `terms.html` and
  `delete-account.html` come from `site/` in `Dev-Faldu/apnedoctors_app` (written by the app's `WebPages`); the build
  sets what's inside their `<main>` in the site's page, word for word. Copy them again when the notice changes.
