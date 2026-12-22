import { setRequestLocale } from "next-intl/server";
import { LegalPage } from "@/components/site/legal-page";
import { siteMetadata } from "@/lib/site";
import { terms } from "@/messages/legal";

export const metadata = siteMetadata("en", "/terms", `${terms.en.title}, Tarazu`);

export default function Page() {
  setRequestLocale("en");
  return <LegalPage page="terms" />;
}
