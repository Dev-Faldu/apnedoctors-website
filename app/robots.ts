import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Sign-in surfaces carry no content worth indexing and should not
        // compete with the pages that explain them.
        disallow: ["/access/", "/offline/"],
      },
    ],
    sitemap: "https://apnedoctors.in/sitemap.xml",
    host: "https://apnedoctors.in",
  };
}
