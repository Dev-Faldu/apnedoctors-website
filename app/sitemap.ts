import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const SITE = "https://apnedoctors.in";

/* Priority reflects what we actually want ranked: the homepage, then the
   audience entry points, then the product detail behind them.

   Two routes are deliberately absent and must stay absent: `/admin/`, the
   control room, which is unlinked and noindex at both the meta tag and the
   X-Robots-Tag header; and `/thanks/`, a post-submit landing that says
   nothing to anyone who arrives at it cold. `scripts/check-links.mjs` fails
   the build if `/admin/` ever appears here. */
const routes: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "/", priority: 1.0, changeFrequency: "weekly" },

  { path: "/hospitals/", priority: 0.9, changeFrequency: "monthly" },
  { path: "/doctors/", priority: 0.9, changeFrequency: "monthly" },
  { path: "/patients/", priority: 0.9, changeFrequency: "monthly" },
  { path: "/pharmacy/", priority: 0.9, changeFrequency: "monthly" },

  { path: "/platform/", priority: 0.8, changeFrequency: "monthly" },
  { path: "/platform/os/", priority: 0.8, changeFrequency: "monthly" },
  { path: "/platform/doctor-console/", priority: 0.7, changeFrequency: "monthly" },
  { path: "/platform/apnemeds/", priority: 0.7, changeFrequency: "monthly" },
  { path: "/platform/patient-app/", priority: 0.7, changeFrequency: "monthly" },
  { path: "/platform/hq/", priority: 0.6, changeFrequency: "monthly" },
  { path: "/platform/ai/", priority: 0.8, changeFrequency: "monthly" },
  { path: "/platform/architecture/", priority: 0.7, changeFrequency: "monthly" },

  { path: "/hospitals/onboarding/", priority: 0.7, changeFrequency: "monthly" },
  { path: "/doctors/join/", priority: 0.7, changeFrequency: "monthly" },
  { path: "/patients/qr-check-in/", priority: 0.8, changeFrequency: "monthly" },

  { path: "/company/about/", priority: 0.6, changeFrequency: "monthly" },
  { path: "/company/team/", priority: 0.6, changeFrequency: "monthly" },
  { path: "/company/security/", priority: 0.7, changeFrequency: "monthly" },
  { path: "/company/careers/", priority: 0.5, changeFrequency: "weekly" },
  { path: "/company/contact/", priority: 0.8, changeFrequency: "monthly" },

  { path: "/legal/privacy/", priority: 0.3, changeFrequency: "yearly" },
  { path: "/legal/terms/", priority: 0.3, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return routes.map((r) => ({
    url: `${SITE}${r.path}`,
    lastModified,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
