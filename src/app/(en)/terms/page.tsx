import { setRequestLocale } from "next-intl/server";
import { LegalPage } from "@/components/site/legal-page";
import { siteMetadata } from "@/lib/site";
import { terms } from "@/messages/legal";

// Looked at again every hour in case our WhatsApp number changed.
export const revalidate = 3600;

export const metadata = siteMetadata("en", "/terms", `${terms.en.title}, Tarazu`, terms.en.description);

export default function Page() {
  setRequestLocale("en");
  return <LegalPage page="terms" />;
}
