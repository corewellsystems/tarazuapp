import { legalUpdated } from "../messages/legal";

/**
 * Every page that search engines may show, by its English address, with the day
 * its words last changed. The site map, the visit counting and the news to
 * search engines all read this list.
 */
export const publicPages = [
  { path: "/", changed: "2026-12-25" },
  { path: "/pos-software-pakistan", changed: "2026-12-25" },
  { path: "/kiryana-store-software", changed: "2026-12-25" },
  { path: "/garments-shop-software", changed: "2026-12-25" },
  { path: "/udhaar-khata-app", changed: "2026-12-25" },
  { path: "/pricing", changed: "2026-12-25" },
  { path: "/android", changed: "2026-12-25" },
  { path: "/about", changed: "2026-12-25" },
  { path: "/terms", changed: legalUpdated },
  { path: "/privacy", changed: legalUpdated },
] as const;
export type PublicPath = (typeof publicPages)[number]["path"];

/** The same page in Urdu. */
export const urduPath = (path: string) => `/ur${path === "/" ? "" : path}`;
