import type { Metadata } from "next";
import type { Locale } from "@/i18n/locales";

/** Where the product lives. Every public link and search tag starts from here. */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tarazuapp.com";

/** Search tags for a public page that exists in both languages. `path` is the English address. */
export function siteMetadata(locale: Locale, path: string, title: string, description?: string): Metadata {
  const urdu = `/ur${path === "/" ? "" : path}`;
  const address = locale === "ur" ? urdu : path;
  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    alternates: { canonical: address, languages: { en: path, ur: urdu, "x-default": path } },
    openGraph: { type: "website", siteName: "Tarazu", title, description, url: address, locale: locale === "ur" ? "ur_PK" : "en_PK" },
    twitter: { card: "summary_large_image" },
  };
}
