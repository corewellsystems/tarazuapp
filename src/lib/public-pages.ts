import { legalUpdated } from "../messages/legal";

export type Page = {
  /** Its English address. The Urdu one is the same under /ur. */
  path: string;
  /** The day its words last changed. */
  changed: string;
  /** The same page in Urdu written with English letters, if there is one. */
  roman?: string;
  /** People write about their shop or its customers on this page, so no visit is counted there. */
  isWrittenIn?: true;
};

/**
 * Every page that search engines may show. The site map, the visit counting,
 * the language tags and the news to search engines all read this list.
 */
export const publicPages = [
  { path: "/", roman: "/roman-urdu", changed: "2026-12-26" },
  { path: "/pos-software-pakistan", changed: "2026-12-26" },
  { path: "/free-pos-software-pakistan", changed: "2026-12-26" },
  { path: "/inventory-software-pakistan", changed: "2026-12-26" },
  { path: "/kiryana-store-software", changed: "2026-12-25" },
  { path: "/garments-shop-software", changed: "2026-12-25" },
  { path: "/udhaar-khata-app", changed: "2026-12-25" },
  { path: "/khata-app-for-pc", changed: "2026-12-26" },
  { path: "/online-store-for-shops", changed: "2026-12-26" },
  { path: "/tools", changed: "2026-12-26" },
  { path: "/tools/tarazu-calculator", isWrittenIn: true, changed: "2026-12-26" },
  { path: "/tools/bill-maker", isWrittenIn: true, changed: "2026-12-26" },
  { path: "/tools/cash-counter", isWrittenIn: true, changed: "2026-12-26" },
  { path: "/tools/profit-calculator", isWrittenIn: true, changed: "2026-12-26" },
  { path: "/tools/gaz-to-meter", isWrittenIn: true, changed: "2026-12-26" },
  { path: "/tools/barcode-labels", isWrittenIn: true, changed: "2026-12-26" },
  { path: "/tools/udhaar-poster", isWrittenIn: true, changed: "2026-12-26" },
  { path: "/guides", changed: "2026-12-26" },
  { path: "/guides/karyana-store-items-list", isWrittenIn: true, changed: "2026-12-26" },
  { path: "/guides/shop-accounts", roman: "/roman-urdu/dukan-ka-hisab-kitab", changed: "2026-12-26" },
  { path: "/guides/udhaar-reminder-messages", isWrittenIn: true, roman: "/roman-urdu/udhaar-wapas-kaise-lein", changed: "2026-12-26" },
  { path: "/guides/barcode-scanner-and-printer", changed: "2026-12-26" },
  { path: "/pricing", changed: "2026-12-25" },
  { path: "/android", changed: "2026-12-26" },
  { path: "/about", changed: "2026-12-26" },
  { path: "/terms", changed: legalUpdated },
  { path: "/privacy", changed: legalUpdated },
] as const satisfies readonly Page[];
export type PublicPath = (typeof publicPages)[number]["path"];

/** The same page in Urdu. */
export const urduPath = (path: string) => `/ur${path === "/" ? "" : path}`;

/** Every address of one page, by the name search engines have for its language. */
export function addressesOf({ path, roman }: Page): Record<string, string> {
  return { en: path, ur: urduPath(path), ...(roman && { "ur-Latn": roman }) };
}
