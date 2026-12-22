import "server-only";
import { getPlatformSettings } from "./services/plan";

/**
 * Our WhatsApp number for wa.me links, such as 923001234567. Null while the admin
 * panel still has the sample number, so no public page shows a wrong one.
 */
export async function helpWhatsapp(): Promise<string | null> {
  const settings = await getPlatformSettings().catch(() => null);
  const digits = settings?.whatsapp.replace(/\D/g, "").replace(/^0/, "92") ?? "";
  return /^923\d{9}$/.test(digits) && !digits.endsWith("0000000") ? digits : null;
}
