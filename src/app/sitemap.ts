import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";
import { PRODUCTS } from "@/lib/catalog/products";
import { COLLECTIONS } from "@/lib/catalog/collections";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = ["", "/shop", "/collections", "/customize", "/our-story", "/artisans", "/sustainability", "/subscription", "/faq", "/contact", "/privacy", "/terms"];
  return [
    ...pages.map((p) => ({ url: `${siteConfig.url}${p}`, lastModified: now, priority: p === "" ? 1 : 0.7 })),
    ...COLLECTIONS.map((c) => ({ url: `${siteConfig.url}/collections/${c.slug}`, lastModified: now, priority: 0.6 })),
    ...PRODUCTS.map((p) => ({ url: `${siteConfig.url}/shop/${p.slug}`, lastModified: new Date(p.addedAt), priority: 0.8 })),
  ];
}
