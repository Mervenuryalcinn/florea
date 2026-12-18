import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  // Product, collection and artisan URLs are appended from the database in Stage 2–3.
  return [{ url: siteConfig.url, lastModified: new Date(), changeFrequency: "weekly", priority: 1 }];
}
