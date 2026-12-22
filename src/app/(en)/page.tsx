import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LandingPage } from "@/components/site/landing-page";
import { siteMetadata } from "@/lib/site";
import { helpWhatsapp } from "@/server/help";

// Made once and kept, then looked at again every hour in case our number changed.
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations({ locale: "en", namespace: "Home" });
  return siteMetadata("en", "/", t("title"), t("description"));
}

export default async function Page() {
  setRequestLocale("en");
  return <LandingPage whatsapp={await helpWhatsapp()} />;
}
