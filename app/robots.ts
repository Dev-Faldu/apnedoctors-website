import type { MetadataRoute } from "next";
import { setting } from "@/lib/content";
import { SettingsSchema } from "@/lib/content/schemas";

export const dynamic = "force-static";

/* The committed defaults. Sign-in surfaces carry no content worth indexing and
   should not compete with the pages that explain them. These are never
   removable from the control room — the SEO module can only add to them. */
const COMMITTED_DISALLOW = ["/access/", "/offline/"];

const Robots = SettingsSchema.shape.robots.unwrap();
const NO_EXTRA: { disallow: string[] } = { disallow: [] };

/* The extra paths the founder added in the control room (SEO -> Robots),
   appended after the committed defaults. Anything that is not a path, or that
   a committed default already covers, is dropped — a malformed entry must not
   be able to produce a robots.txt that says something unintended. This is the
   whole of what `settings.robots` does; keep components/admin/modules/Seo.tsx's
   copy describing exactly this. */
function extraDisallow(): string[] {
  const seen = new Set(COMMITTED_DISALLOW);
  const out: string[] = [];
  for (const raw of setting("robots", Robots, NO_EXTRA).disallow) {
    const path = raw.trim();
    if (!path.startsWith("/") || seen.has(path)) continue;
    seen.add(path);
    out.push(path);
  }
  return out;
}

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [...COMMITTED_DISALLOW, ...extraDisallow()],
      },
    ],
    sitemap: "https://apnedoctors.in/sitemap.xml",
    host: "https://apnedoctors.in",
  };
}
