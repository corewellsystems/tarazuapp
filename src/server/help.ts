import "server-only";
import { db } from "./db/client";
import { platformSettings } from "./db/schema";

/**
 * Our WhatsApp number for wa.me links, such as 923001234567. Null while the admin
 * panel still has the sample number, so no public page shows a wrong one.
 */
export async function helpWhatsapp(): Promise<string | null> {
  const rows = await db.select({ whatsapp: platformSettings.whatsapp }).from(platformSettings).catch(() => []);
  const digits = rows[0]?.whatsapp.replace(/\D/g, "").replace(/^0/, "92") ?? "";
  return /^923\d{9}$/.test(digits) && !digits.endsWith("0000000") ? digits : null;
}
