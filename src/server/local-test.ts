import "server-only";

/**
 * True while developing, and when the built app is tried on this PC with
 * LOCAL_TEST=yes in .env.local. Emails then go to the test inbox, and the admin
 * panel opens without two-step sign in. Never set this on the real site.
 */
export const isLocalTest = process.env.NODE_ENV !== "production" || process.env.LOCAL_TEST === "yes";
