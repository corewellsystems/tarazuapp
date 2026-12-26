import type { MetadataRoute } from "next";
import { addressesOf, publicPages } from "@/lib/public-pages";
import { siteUrl } from "@/lib/site";

/** The public pages, each with its other languages. */
export default function sitemap(): MetadataRoute.Sitemap {
  return publicPages.flatMap((page) => {
    const languages = Object.fromEntries(Object.entries(addressesOf(page)).map(([language, path]) => [language, siteUrl + path]));
    return Object.values(languages).map((url) => ({ url, lastModified: page.changed, alternates: { languages: { ...languages, "x-default": languages.en } } }));
  });
}
