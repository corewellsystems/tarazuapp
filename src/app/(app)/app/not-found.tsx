import { useTranslations } from "next-intl";
import { LinkButton } from "@/components/ui/button";

/** For a page inside the app that does not exist. The menu stays. */
export default function PageNotFound() {
  const t = useTranslations("Common");
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
      <h1 className="text-2xl font-semibold">{t("pageMissing")}</h1>
      <p className="mt-1 text-soft">{t("pageMissingText")}</p>
      <LinkButton href="/app" look="main" className="mt-6">
        {t("goHome")}
      </LinkButton>
    </div>
  );
}
