import type { MetadataRoute } from "next";
import { publicPages, urduPath } from "@/lib/public-pages";
import { siteUrl } from "@/lib/site";

/** The public pages, each with its other language. */
export default function sitemap(): MetadataRoute.Sitemap {
  return publicPages.flatMap(({ path, changed }) => {
    const [en, ur] = [siteUrl + path, siteUrl + urduPath(path)];
    return [en, ur].map((url) => ({ url, lastModified: changed, alternates: { languages: { en, ur, "x-default": en } } }));
  });
}
