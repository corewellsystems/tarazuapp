import { setRequestLocale } from "next-intl/server";
import { LegalPage } from "@/components/site/legal-page";
import { siteMetadata } from "@/lib/site";
import { terms } from "@/messages/legal";

export const metadata = siteMetadata("ur", "/terms", `${terms.ur.title}, Tarazu`);

export default function Page() {
  setRequestLocale("ur");
  return <LegalPage page="terms" />;
}
