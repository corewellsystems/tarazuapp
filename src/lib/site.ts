import type { Metadata } from "next";
import type { Locale } from "@/i18n/locales";
import { addressesOf, publicPages, type PublicPath } from "./public-pages";

/** Where the product lives. Every public link and search tag starts from here. */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tarazuapp.com";

/** Some pages also exist in Urdu written with English letters. */
export type SiteLanguage = Locale | "roman";

/** What search engines and browsers call each language. */
export const languageTags: Record<SiteLanguage, string> = { en: "en", ur: "ur", roman: "ur-Latn" };

export const pageAt = (path: PublicPath) => publicPages.find((page) => page.path === path)!;
export const addressIn = (language: SiteLanguage, path: PublicPath) => addressesOf(pageAt(path))[languageTags[language]]!;

const mainPicture = "/opengraph-image";
/** The picture of one page, for WhatsApp and Facebook. Urdu pages show the main one, because Nastaliq letters cannot be drawn in it. */
export const pictureOf = (language: SiteLanguage, path: PublicPath) => (language === "ur" ? mainPicture : `/share${addressIn(language, path)}`);

/** Search tags for a public page. `path` is its English address. */
export function siteMetadata(language: SiteLanguage, path: PublicPath, title: string, description: string, picture = mainPicture): Metadata {
  const address = addressIn(language, path);
  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    alternates: { canonical: address, languages: { ...addressesOf(pageAt(path)), "x-default": path } },
    openGraph: { type: "website", siteName: "Tarazu", title, description, url: address, locale: language === "en" ? "en_PK" : "ur_PK", images: [{ url: picture, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image" },
  };
}
