import { useLocale, useTranslations } from "next-intl";
import { plainShop } from "@/components/receipt/plain-shop";
import { Receipt } from "@/components/receipt/receipt";
import type { ReceiptData } from "@/components/receipt/receipt-data";
import { BalanceBeam } from "@/components/balance-beam";
import { Money } from "@/components/ui/money";
import { priceWords } from "@/lib/price-words";
import { organizationData, siteData, softwareData } from "@/lib/search-data";
import { messagesFor } from "@/messages";
import type { Locale } from "@/i18n/locales";
import { trialDays } from "@/shared/plans";
import { LiveBill } from "./live-bill";
import { TopicLinks } from "./page-links";
import { PhoneApp } from "./phone-app";
import { Plans } from "./plans";
import { Questions } from "./questions";
import { Safety } from "./safety";
import { SiteFrame } from "./site-frame";
import { useSitePath } from "./site-path";
import { Start } from "./start";
import { StructuredData } from "./structured-data";
import { heading, wide } from "./style";

const questionNumbers = [1, 9, 2, 3, 4, 5, 6, 7, 8] as const;

/** The front page. The first thing a shopkeeper sees is a bill that works. */
export function LandingPage({ whatsapp }: { whatsapp: string | null }) {
  const t = useTranslations("Home");
  const to = useSitePath();
  return (
    <SiteFrame path="/">
      <StructuredData data={[siteData, organizationData(whatsapp), softwareData(t("description"))]} />
      <main>
        <section className={`${wide} grid items-center gap-x-14 gap-y-10 py-12 lg:grid-cols-[1.1fr_1fr] lg:py-20`}>
          <div>
            <h1 className="text-3xl font-semibold text-balance">
              <span className="mb-3 block text-lg font-medium text-soft">{t("whatItIs")}</span> {t("headline")}
            </h1>
            <p className="mt-5 max-w-lg text-xl text-soft">{t("text")}</p>
            <Start whatsapp={whatsapp} />
          </div>
          <div>
            <LiveBill />
            <p className="mt-3 text-center text-sm text-soft">{t("tryIt")}</p>
          </div>
        </section>

        <PhoneApp whatsapp={whatsapp} />
        <Problems />
        <Steps />
        <Features />
        <BothLanguages />
        <section className="border-t border-line">
          <div className={`${wide} py-16 lg:py-24`}>
            <h2 className={`${heading} mb-8`}>{t("topicsTitle")}</h2>
            <TopicLinks topics={["kiryana", "garments", "udhaar", "inventory", "onlineStore", "pos"]} className="sm:grid-cols-2 lg:grid-cols-3" />
          </div>
        </section>

        <Safety />

        <section id="price" className={`${wide} scroll-mt-20 py-16 lg:py-24`}>
          <h2 className={heading}>{t("priceTitle")}</h2>
          <p className="mt-2 mb-6 text-lg text-soft">{t("priceText", { days: trialDays })}</p>
          <Plans />
          <a href={to("/pricing")} className="mt-4 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
            {t("allPlans")}
          </a>
        </section>

        <section className="border-t border-line bg-cream-fade">
          <div className={`${wide} py-16 lg:py-24`}>
            <h2 className={heading}>{t("toolsTitle")}</h2>
            <p className="mt-2 mb-8 text-lg">{t("toolsText")}</p>
            <TopicLinks topics={["calculatorTool", "billTool", "cashTool", "profitTool", "itemsGuide", "remindersGuide"]} className="sm:grid-cols-2 lg:grid-cols-3" />
            <a href={to("/tools")} className="mt-6 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
              {t("allTools")}
            </a>
          </div>
        </section>

        <Questions title={t("questionsTitle")} questions={questionNumbers.map((number) => [t(`q${number}`), t(`a${number}`, priceWords)])} />

        <section className="border-t border-line bg-cream-fade">
          <div className={`${wide} flex flex-wrap items-center justify-between gap-10 py-16`}>
            <div className="max-w-xl">
              <h2 className={heading}>{t("lastTitle")}</h2>
              <Start whatsapp={whatsapp} onCream />
            </div>
            <BalanceBeam total={1} paid={1} className="w-64 max-sm:hidden" />
          </div>
        </section>
      </main>
    </SiteFrame>
  );
}

/** Set like a page of the paper register: ruled lines, with the old way crossed out. */
function Problems() {
  const t = useTranslations("Home");
  return (
    <section className="border-b border-line bg-surface">
      <div className={`${wide} py-16 lg:py-24`}>
        <h2 className={heading}>{t("problemsTitle")}</h2>
        <dl className="mt-8 border-t-2 border-owed/60">
          {([1, 2, 3, 4] as const).map((number) => (
            <div key={number} className="grid gap-x-10 gap-y-1 border-b border-line-strong py-5 md:grid-cols-2">
              <dt className="text-lg text-soft">{t(`problem${number}`)}</dt>
              <dd className="text-lg font-semibold md:border-s-2 md:border-owed/60 md:ps-10">{t(`answer${number}`)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Steps() {
  const t = useTranslations("Home");
  const tSale = useTranslations("Bill");
  return (
    <section className={`${wide} py-16 lg:py-24`}>
      <h2 className={heading}>{t("stepsTitle")}</h2>
      <ol className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-3">
        <Step number={1} title={t("step1")} text={t("step1Text")}>
          <div className="grid w-full grid-cols-2 gap-2.5">
            {(
              [
                ["itemRice", 32_000],
                ["itemOil", 54_500],
                ["itemTea", 48_000],
              ] as const
            ).map(([item, price], index) => (
              <div key={item} className={`flex min-h-20 flex-col justify-between rounded-2xl border bg-surface p-3 text-sm ${index === 1 ? "border-ink bg-cream-fade" : "border-line"}`}>
                <span className="font-medium">{t(item)}</span>
                <Money paisa={price} className="font-semibold" />
              </div>
            ))}
          </div>
        </Step>
        <Step number={2} title={t("step2")} text={t("step2Text")}>
          <div className="w-full space-y-2.5">
            <div className="flex items-baseline justify-between px-1">
              <span className="font-semibold">{tSale("total")}</span>
              <Money paisa={54_500} className="text-2xl font-bold" />
            </div>
            <div className="grid min-h-14 place-items-center rounded-xl cream-box text-lg font-semibold">
              <span>
                {tSale("cash")} <Money paisa={54_500} />
              </span>
            </div>
          </div>
        </Step>
        <Step number={3} title={t("step3")} text={t("step3Text")}>
          <SampleReceipt locale={useLocale()} isShort />
        </Step>
      </ol>
    </section>
  );
}

function Step(props: { number: number; title: string; text: string; children: React.ReactNode }) {
  return (
    <li className="flex flex-col">
      <div aria-hidden className="flex h-60 items-center justify-center overflow-hidden rounded-3xl border border-line bg-canvas p-5">
        {props.children}
      </div>
      <h3 className="mt-4 text-xl font-semibold">
        {props.number}. {props.title}
      </h3>
      <p className="text-soft">{props.text}</p>
    </li>
  );
}

/** The real receipt component, with sample items. */
function SampleReceipt({ locale, isShort = false }: { locale: Locale; isShort?: boolean }) {
  const words = messagesFor(locale, ["Home"]).Home;
  const english = messagesFor("en", ["Home"]).Home;
  const line = (key: "itemRice" | "itemOil" | "itemTea", unit: string, quantity: number, unitPrice: number) => ({
    name: english[key],
    nameUr: words[key],
    pack: null,
    unit,
    quantity,
    unitPrice,
    gross: (unitPrice * quantity) / 1000,
    discount: 0,
  });
  const data: ReceiptData = {
    number: "A1-00042",
    isOffline: false,
    isCancelled: false,
    soldAt: "2026-12-20T11:30:00Z",
    branch: { name: "Main", address: null, phone: null },
    person: null,
    customer: null,
    lines: [line("itemRice", "kg", 1500, 32_000), ...(isShort ? [] : [line("itemOil", "piece", 1000, 54_500), line("itemTea", "piece", 1000, 48_000)])],
    subtotal: isShort ? 48_000 : 150_500,
    discount: 0,
    tax: 0,
    charges: 0,
    roundOff: 0,
    grandTotal: isShort ? 48_000 : 150_500,
    payments: isShort ? [] : [{ method: locale === "ur" ? "نقد" : "Cash", amount: 200_000 }],
    change: isShort ? 0 : 49_500,
    onKhata: 0,
    khataBalance: null,
    dueOn: null,
    note: null,
  };
  return (
    <div className="rounded-sm bg-white p-4 shadow-raised">
      <Receipt
        data={data}
        business={plainShop({
          name: "Bismillah Store",
          nameUr: "بسم اللہ اسٹور",
          phone: "0300 0000000",
          city: locale === "ur" ? "کراچی" : "Karachi",
          receiptLanguage: locale,
          receiptSize: isShort ? "58" : "80",
        })}
      />
    </div>
  );
}

function Features() {
  const t = useTranslations("Home");
  return (
    <section id="features" className="scroll-mt-20 bg-ink text-white">
      <div className={`${wide} py-16 lg:py-24`}>
        <h2 className={heading}>{t("featuresTitle")}</h2>
        <div className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {(["sell", "stock", "khata", "know"] as const).map((group) => (
            <section key={group}>
              <h3 className="border-b-2 border-cream pb-2 text-xl font-semibold text-cream">{t(group)}</h3>
              <ul className="mt-1 divide-y divide-white/15">
                {([1, 2, 3, 4] as const).map((number) => (
                  <li key={number} className="py-3">
                    {t(`${group}${number}`)}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}

function BothLanguages() {
  const t = useTranslations("Home");
  return (
    <section className={`${wide} grid items-center gap-x-14 gap-y-10 py-16 lg:grid-cols-[1fr_auto] lg:py-24`}>
      <div>
        <h2 className={heading}>{t("bothTitle")}</h2>
        <p className="mt-3 text-lg text-soft">{t("bothText")}</p>
      </div>
      <div className="flex flex-wrap items-start justify-center gap-6 lg:flex-nowrap">
        <SampleReceipt locale="en" />
        <SampleReceipt locale="ur" />
      </div>
    </section>
  );
}
