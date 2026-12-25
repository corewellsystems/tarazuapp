import { ShieldCheckIcon } from "@phosphor-icons/react/ssr";
import { useTranslations } from "next-intl";
import { LinkButton } from "@/components/ui/button";
import { trialDays } from "@/shared/plans";
import { useSitePath } from "./site-frame";

/** The two ways to begin: open a shop, or ask us first. */
export function Start({ whatsapp, onCream = false }: { whatsapp: string | null; onCream?: boolean }) {
  const t = useTranslations("Home");
  const to = useSitePath();
  return (
    <>
      <div className="mt-8 flex flex-wrap gap-3">
        <LinkButton href="/signup" look={onCream ? "dark" : "main"} className="min-h-14 px-7 text-lg">
          {t("start")}
        </LinkButton>
        {whatsapp && (
          <LinkButton href={`https://wa.me/${whatsapp}`} className="min-h-14 px-6 text-lg">
            {t("askWhatsapp")}
          </LinkButton>
        )}
      </div>
      <p className={`mt-3 ${onCream ? "" : "text-soft"}`}>{t("noCard", { days: trialDays })}</p>
      {!onCream && (
        <a href={`${to("/")}#safety`} className="mt-1 inline-flex min-h-11 items-center gap-2 text-paid underline-offset-4 hover:underline">
          <ShieldCheckIcon size={22} className="shrink-0" />
          {t("safeLine")}
        </a>
      )}
    </>
  );
}
