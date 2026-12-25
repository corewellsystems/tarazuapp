import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/** Everyone may read the public pages, AI assistants too. "/app$" and "/app/" leave "/apple-icon", our logo, open. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/api/public/"],
      disallow: ["/app$", "/app/", "/admin", "/api/", "/blocked", "/welcome", "/ready", "/verify", "/two-step", "/offline", "/dev"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
