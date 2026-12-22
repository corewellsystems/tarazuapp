import { setRequestLocale } from "next-intl/server";
import { LegalPage } from "@/components/site/legal-page";
import { siteMetadata } from "@/lib/site";
import { privacy } from "@/messages/legal";

export const metadata = siteMetadata("en", "/privacy", `${privacy.en.title}, Tarazu`);

export default function Page() {
  setRequestLocale("en");
  return <LegalPage page="privacy" />;
}
