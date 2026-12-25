import { setRequestLocale } from "next-intl/server";
import { LegalPage } from "@/components/site/legal-page";
import { siteMetadata } from "@/lib/site";
import { terms } from "@/messages/legal";

// Looked at again every hour in case our WhatsApp number changed.
export const revalidate = 3600;

export const metadata = siteMetadata("ur", "/terms", `${terms.ur.title}, Tarazu`, terms.ur.description);

export default function Page() {
  setRequestLocale("ur");
  return <LegalPage page="terms" />;
}
