import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/app", "/admin", "/api", "/blocked", "/welcome", "/ready", "/verify", "/two-step", "/offline", "/dev"] },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
