import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const SITE_ORIGIN = "https://eikeitsu.github.io/CertBridge";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${SITE_ORIGIN}/sitemap.xml`,
  };
}
