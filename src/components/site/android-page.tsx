import { CheckIcon } from "@phosphor-icons/react/ssr";
import { useTranslations } from "next-intl";
import { LinkButton } from "@/components/ui/button";
import { Money } from "@/components/ui/money";
import { androidAppData, breadcrumbData } from "@/lib/search-data";
import { planPrice } from "@/shared/money";
import { GetApp } from "./phone-app";
import { PhoneShot } from "./phone-shot";
import { Questions } from "./questions";
import { SiteFrame } from "./site-frame";
import { useSitePath } from "./site-path";
import { StructuredData } from "./structured-data";
import { heading, wide } from "./style";

const screens = ["today", "sell", "receipt", "offline", "khata", "stock"] as const;
const numbers = [1, 2, 3, 4, 5, 6] as const;
const questionNumbers = [7, ...numbers] as const;

/** The Android app's own page. Adverts can lead straight here. */
export function AndroidPage({ whatsapp }: { whatsapp: string | null }) {
  const t = useTranslations("Android");
  const tHome = useTranslations("Home");
  const tCommon = useTranslations("Common");
  const to = useSitePath();
  return (
    <SiteFrame path="/android">
      <StructuredData
        data={[
          breadcrumbData([
            { name: tCommon("name"), path: to("/") },
            { name: t("name"), path: to("/android") },
          ]),
          androidAppData(t("pageDescription")),
        ]}
      />
      <main>
        <section className="overflow-hidden border-b border-line bg-cream-fade">
          <div className={`${wide} grid items-center gap-x-10 gap-y-12 pt-12 lg:grid-cols-[1.15fr_1fr] lg:pt-16`}>
            <div className="lg:pb-16">
              <h1 className="text-3xl font-semibold text-balance">
                <span className="mb-3 block text-lg font-medium">{t("whatItIs")}</span> {t("headline")}
              </h1>
              <p className="mt-5 max-w-lg text-xl">{t("text")}</p>
              <GetApp whatsapp={whatsapp} />
            </div>
            <div className="-mb-20 flex items-start justify-center">
              <PhoneShot screen="bill" label={t("bill")} isFirst className="relative z-10 w-66 max-sm:w-56" />
              <PhoneShot screen="today" label={t("today")} isFirst className="mt-20 -ms-12 w-60 max-sm:-ms-16 max-sm:w-52" />
            </div>
          </div>
        </section>

        <section className="py-16 lg:py-24">
          <div className={wide}>
            <h2 className={heading}>{t("screensTitle")}</h2>
            <p className="mt-2 text-lg text-soft">{t("screensText")}</p>
          </div>
          <ul className={`${wide} slide-row mt-10 flex snap-x gap-x-6 gap-y-14 pb-12 lg:grid lg:grid-cols-3 lg:overflow-visible lg:pb-0`}>
            {screens.map((screen) => (
              <li key={screen} className="flex w-60 shrink-0 snap-center flex-col lg:w-auto lg:items-center lg:text-center">
                <PhoneShot screen={screen} label={t(screen)} className="w-60" />
                <h3 className="mt-6 text-xl font-semibold">{t(screen)}</h3>
                <p className="text-soft">{t(`${screen}Text`)}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-y border-line bg-surface">
          <div className={`${wide} grid gap-x-14 gap-y-8 py-16 lg:grid-cols-[1fr_1.6fr] lg:py-20`}>
            <h2 className={heading}>{t("alsoTitle")}</h2>
            <ul className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
              {numbers.map((number) => (
                <li key={number} className="flex gap-3 text-lg">
                  <CheckIcon size={20} weight="bold" className="mt-1.5 shrink-0 text-paid" />
                  {t(`also${number}`)}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`${wide} py-16 lg:py-24`}>
          <h2 className={heading}>{t("stepsTitle")}</h2>
          <ol className="mt-8 grid gap-x-10 gap-y-8 md:grid-cols-3">
            {([1, 2, 3] as const).map((number) => (
              <li key={number} className="border-t-2 border-ink pt-4">
                <h3 className="text-xl font-semibold">
                  {number}. {t(`step${number}`)}
                </h3>
                <p className="mt-1 text-soft">{t(`step${number}Text`)}</p>
              </li>
            ))}
          </ol>
        </section>

        <Price />

        <Questions title={tHome("questionsTitle")} questions={questionNumbers.map((number) => [t(`q${number}`), t(`a${number}`)])} />

        <section className="border-t border-line bg-cream-fade">
          <div className={`${wide} py-16`}>
            <h2 className={`${heading} max-w-xl`}>{t("lastTitle")}</h2>
            <GetApp whatsapp={whatsapp} />
          </div>
        </section>
      </main>
    </SiteFrame>
  );
}

/** What the app costs, and one sum with the smallest plan. */
function Price() {
  const t = useTranslations("Android");
  const tSettings = useTranslations("Settings");
  const to = useSitePath();
  const sums = [
    [tSettings("planBasic"), { plan: "basic", withApp: false }],
    [t("name"), { plan: null, withApp: true }],
  ] as const;
  return (
    <section id="price" className="scroll-mt-20 bg-ink text-white">
      <div className={`${wide} grid items-center gap-x-14 gap-y-10 py-16 lg:grid-cols-2 lg:py-20`}>
        <div>
          <h2 className={heading}>{t("priceTitle")}</h2>
          <p className="mt-3 text-lg text-white/75">{t("priceText")}</p>
          <p className="mt-6 flex flex-wrap items-baseline gap-x-3">
            <span className="text-3xl font-bold text-cream">
              <Money paisa={planPrice({ plan: null, withApp: true }, "month")} />
            </span>
            <span className="text-lg">{tSettings("perMonth")}</span>
          </p>
          <p className="mt-1 text-white/75">
            <Money paisa={planPrice({ plan: null, withApp: true }, "year")} /> {tSettings("perYear")}
          </p>
        </div>
        <div className="rounded-3xl bg-surface p-6 text-ink sm:p-8">
          <p className="font-semibold">{t("example", { plan: tSettings("planBasic") })}</p>
          <dl className="mt-3 text-lg">
            {sums.map(([name, order]) => (
              <div key={name} className="flex justify-between gap-4 border-b border-line py-3">
                <dt>{name}</dt>
                <dd>
                  <Money paisa={planPrice(order, "month")} />
                </dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 py-3 text-xl font-semibold">
              <dt>{tSettings("perMonth")}</dt>
              <dd>
                <Money paisa={planPrice({ plan: "basic", withApp: true }, "month")} />
              </dd>
            </div>
          </dl>
          <LinkButton href={to("/pricing")} className="mt-3 w-full">
            {t("allPrices")}
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
