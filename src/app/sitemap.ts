import type { MetadataRoute } from "next";
import { PRESETS } from "@/lib/presets";
import { REDUCE_PAGES } from "@/lib/reduce-pages";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, priority: 1 },
    ...PRESETS.map((p) => ({ url: `${SITE_URL}/${p.slug}`, lastModified: now, priority: 0.9 })),
    ...REDUCE_PAGES.map((p) => ({ url: `${SITE_URL}/${p.slug}`, lastModified: now, priority: 0.8 })),
    { url: `${SITE_URL}/signature`, lastModified: now, priority: 0.8 },
    { url: `${SITE_URL}/privacy`, lastModified: now, priority: 0.2 },
    { url: `${SITE_URL}/terms`, lastModified: now, priority: 0.2 },
  ];
}
