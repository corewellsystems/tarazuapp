export const locales = ["en", "ur"] as const;
export type Locale = (typeof locales)[number];

/** Remembers the language someone picked. */
export const localeCookie = "lang";

export function toLocale(value: string | undefined): Locale {
  return locales.find((locale) => locale === value) ?? "en";
}

export function directionOf(locale: Locale): "ltr" | "rtl" {
  return locale === "ur" ? "rtl" : "ltr";
}
