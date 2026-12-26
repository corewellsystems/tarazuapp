import { addressesOf, publicPages, type Page } from "./public-pages";

/**
 * Counting visits and adverts: Google Analytics, Meta (Facebook, Instagram) and
 * TikTok. Each one is off until its ID is set, and a new ID needs a new build.
 *
 * It runs only on the pages listed here. Nobody writes a password, a customer's name or
 * a shop's data on them, because a script from another company can read the page it is on.
 */
export const countedPages = [...publicPages.filter((page: Page) => !page.isWrittenIn).flatMap((page) => Object.values(addressesOf(page))), "/ready"];

/** An ID goes into a script, so anything that does not look like one is refused. */
function idFrom(name: string, shape: RegExp): string | null {
  const id = process.env[name]?.trim();
  if (!id) return null;
  if (shape.test(id)) return id;
  console.warn(`${name} does not look right, so it is not used.`);
  return null;
}

export const googleId = idFrom("GOOGLE_ANALYTICS_ID", /^G-[A-Z0-9]+$/);
export const metaId = idFrom("META_PIXEL_ID", /^\d+$/);
export const tiktokId = idFrom("TIKTOK_PIXEL_ID", /^[A-Z0-9]+$/);

/** The addresses that the pages above may load from and send to. */
export const trackingHosts = [
  ...(googleId ? ["https://*.googletagmanager.com", "https://*.google-analytics.com", "https://*.analytics.google.com"] : []),
  ...(metaId ? ["https://connect.facebook.net", "https://www.facebook.com"] : []),
  ...(tiktokId ? ["https://analytics.tiktok.com", "https://*.tiktokw.us"] : []),
];
