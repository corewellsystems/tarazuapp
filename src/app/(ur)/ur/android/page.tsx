import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AndroidPage } from "@/components/site/android-page";
import { siteMetadata } from "@/lib/site";
import { helpWhatsapp } from "@/server/help";

// Made once and kept, then looked at again every hour in case our number changed.
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations({ locale: "ur", namespace: "Android" });
  return siteMetadata("ur", "/android", t("pageTitle"), t("pageDescription"));
}

export default async function Page() {
  setRequestLocale("ur");
  return <AndroidPage whatsapp={await helpWhatsapp()} />;
}
