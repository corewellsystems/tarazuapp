import { CheckIcon, WhatsappLogoIcon } from "@phosphor-icons/react/ssr";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { LinkButton } from "@/components/ui/button";
import { whatsappLink } from "@/lib/whatsapp";
import { formatMoney, planPrice } from "@/shared/money";
import { trialDays } from "@/shared/plans";
import { PhoneShot } from "./phone-shot";
import { useSitePath } from "./site-frame";
import { heading, wide } from "./style";

/** The Android app, on the front page. */
export function PhoneApp({ whatsapp }: { whatsapp: string | null }) {
  const t = useTranslations("Android");
  const to = useSitePath();
  return (
    <section id="app" className="scroll-mt-20 overflow-hidden border-y border-line bg-cream-fade">
      <div className={`${wide} grid items-center gap-x-10 gap-y-12 pt-16 lg:grid-cols-[1fr_1.15fr] lg:pt-20`}>
        <div className="lg:pb-20">
          <h2 className={heading}>{t("homeTitle")}</h2>
          <p className="mt-3 max-w-lg text-lg">{t("homeText")}</p>
          <ul className="mt-6 space-y-2.5">
            {([1, 2, 3, 4] as const).map((number) => (
              <li key={number} className="flex gap-3 text-lg">
                <CheckIcon size={20} weight="bold" className="mt-1.5 shrink-0 text-paid" />
                {t(`home${number}`)}
              </li>
            ))}
          </ul>
          <GetApp whatsapp={whatsapp} />
          <Link href={to("/android")} className="mt-1 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
            {t("more")}
          </Link>
        </div>
        <div className="-mb-16 flex items-start justify-center">
          <PhoneShot screen="today" label={t("today")} className="mt-20 -me-16 w-60 max-sm:-me-28 max-sm:w-52" />
          <PhoneShot screen="bill" label={t("bill")} className="relative z-10 w-66 max-sm:w-60" />
          <PhoneShot screen="khata" label={t("khata")} className="mt-20 -ms-16 w-60 max-sm:-ms-28 max-sm:w-52" />
        </div>
      </div>
    </section>
  );
}

/** The two ways to begin, with the price under them. */
export function GetApp({ whatsapp }: { whatsapp: string | null }) {
  const t = useTranslations("Android");
  const tHome = useTranslations("Home");
  return (
    <>
      <div className="mt-8 flex flex-wrap gap-3">
        <LinkButton href="/signup" look="dark" className="min-h-14 px-7 text-lg">
          {tHome("start")}
        </LinkButton>
        {whatsapp && (
          <LinkButton href={whatsappLink(whatsapp, t("ask"))} className="min-h-14 px-6 text-lg">
            <WhatsappLogoIcon size={22} />
            {t("get")}
          </LinkButton>
        )}
      </div>
      <p className="mt-3 font-medium">{t("price", { price: formatMoney(planPrice({ plan: null, withApp: true }, "month")), days: trialDays })}</p>
    </>
  );
}
