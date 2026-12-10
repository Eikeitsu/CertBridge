import type { MetadataRoute } from "next";
import { source } from "@/lib/source";

export const dynamic = "force-static";

const SITE_ORIGIN = "https://eikeitsu.github.io/CertBridge";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [
    { url: `${SITE_ORIGIN}/`, lastModified: now, priority: 1.0 },
    { url: `${SITE_ORIGIN}/en`, lastModified: now, priority: 0.9 },
  ];

  for (const page of [...source.getPages("zh"), ...source.getPages("en")]) {
    entries.push({
      url: `${SITE_ORIGIN}${page.url}`,
      lastModified: now,
      priority: 0.8,
    });
  }

  return entries;
}
