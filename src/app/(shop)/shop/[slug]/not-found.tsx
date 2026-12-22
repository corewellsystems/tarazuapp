import { useTranslations } from "next-intl";
import { LanguageSwitch } from "@/components/language-switch";
import { PoweredBy } from "@/components/powered-by";

export default function ShopNotFound() {
  const t = useTranslations("Shopfront");
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-3 px-5 text-center">
      <h1 className="text-2xl font-semibold">{t("closedTitle")}</h1>
      <p className="text-lg text-soft">{t("closedText")}</p>
      <LanguageSwitch />
      <PoweredBy />
    </main>
  );
}
