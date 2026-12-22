import { setRequestLocale } from "next-intl/server";
import { LegalPage } from "@/components/site/legal-page";
import { siteMetadata } from "@/lib/site";
import { privacy } from "@/messages/legal";

export const metadata = siteMetadata("ur", "/privacy", `${privacy.ur.title}, Tarazu`);

export default function Page() {
  setRequestLocale("ur");
  return <LegalPage page="privacy" />;
}
