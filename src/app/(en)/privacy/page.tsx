import { setRequestLocale } from "next-intl/server";
import { LegalPage } from "@/components/site/legal-page";
import { siteMetadata } from "@/lib/site";
import { privacy } from "@/messages/legal";

// Looked at again every hour in case our WhatsApp number changed.
export const revalidate = 3600;

export const metadata = siteMetadata("en", "/privacy", `${privacy.en.title}, Tarazu`, privacy.en.description);

export default function Page() {
  setRequestLocale("en");
  return <LegalPage page="privacy" />;
}
