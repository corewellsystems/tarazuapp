import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/** The public pages, each with its other language. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/android", "/terms", "/privacy"].flatMap((path) => {
    const languages = { en: `${siteUrl}${path || "/"}`, ur: `${siteUrl}/ur${path}` };
    return Object.values(languages).map((url) => ({ url, alternates: { languages } }));
  });
}
