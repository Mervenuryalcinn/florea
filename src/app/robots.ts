import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api", "/account", "/cart", "/checkout", "/render-studio", "/login", "/register", "/admin"] }],
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
