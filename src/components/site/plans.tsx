"use client";

import { CheckIcon, DeviceMobileIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useState } from "react";
import { LinkButton } from "@/components/ui/button";
import { Money } from "@/components/ui/money";
import { planNames } from "@/lib/plan-name";
import { planPrice } from "@/shared/money";
import { planDetails, plans, type Feature, type Plan } from "@/shared/plans";
import { useSitePath } from "./site-frame";

const about = { basic: "planBasicFor", mid: "planMidFor", pro: "planProFor" } as const;

/** Not sold until it works. */
const notYet: Feature[] = ["ai_data"];

/** Prices and limits come from the same file the system uses, so they can never disagree. */
export function Plans() {
  const t = useTranslations("Home");
  const tSettings = useTranslations("Settings");
  const tNav = useTranslations("Nav");
  const to = useSitePath();
  const [isYearly, setYearly] = useState(false);
  const period = isYearly ? "year" : "month";

  const before = (plan: Plan) => plans[plans.indexOf(plan) - 1];
  const added = (plan: Plan) =>
    planDetails[plan].features.filter((feature) => !notYet.includes(feature) && !(before(plan) && planDetails[before(plan)!].features.includes(feature)));

  return (
    <>
      <div role="group" aria-label={t("navPrice")} className="inline-flex rounded-xl border border-line-strong bg-surface p-1">
        {[false, true].map((yearly) => (
          <button
            key={String(yearly)}
            type="button"
            aria-pressed={isYearly === yearly}
            onClick={() => setYearly(yearly)}
            className="min-h-11 rounded-lg px-4 font-medium text-soft hover:text-ink aria-pressed:bg-ink aria-pressed:text-white"
          >
            {tSettings(yearly ? "yearly" : "monthly")}
          </button>
        ))}
      </div>

      <div className="mt-6 grid items-start gap-5 lg:grid-cols-3">
        {plans.map((plan) => {
          const details = planDetails[plan];
          const previous = before(plan);
          const isPro = plan === "pro";
          return (
            <section key={plan} className={`flex h-full flex-col rounded-3xl border p-6 ${isPro ? "border-ink bg-ink text-white" : "border-line bg-surface"}`}>
              <h3 className="text-xl font-semibold">{tSettings(planNames[plan])}</h3>
              <p className={isPro ? "text-white/75" : "text-soft"}>{t(about[plan])}</p>
              <p className="mt-5">
                <Money paisa={planPrice({ plan, withApp: false }, period)} className="text-2xl font-bold" />{" "}
                <span className={isPro ? "text-white/75" : "text-soft"}>{tSettings(isYearly ? "perYear" : "perMonth")}</span>
              </p>
              <ul className="mt-5 flex-1 space-y-2">
                <Point isPro={isPro}>{tSettings("usersCount", { count: details.users })}</Point>
                <Point isPro={isPro}>{tSettings("branchesCount", { count: details.branches })}</Point>
                {previous && <li className={`pt-2 text-sm ${isPro ? "text-white/75" : "text-soft"}`}>{t("plus", { plan: tSettings(planNames[previous]) })}</li>}
                {added(plan).map((feature) => (
                  <Point key={feature} isPro={isPro}>
                    {tNav(`feature_${feature}`)}
                  </Point>
                ))}
                {!previous && <li className="pt-2 text-sm text-soft">{t("everyPlanList")}</li>}
              </ul>
              <LinkButton href="/signup" look={isPro ? "main" : "second"} className="mt-6 w-full">
                {t("start")}
              </LinkButton>
            </section>
          );
        })}
      </div>

      <section className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4 rounded-3xl border border-line bg-surface p-6">
        <DeviceMobileIcon size={40} className="shrink-0" />
        <div className="min-w-60 flex-1">
          <h3 className="text-xl font-semibold">
            {t("navApp")}: + <Money paisa={planPrice({ plan: null, withApp: true }, period)} /> <span className="text-base font-normal text-soft">{tSettings(isYearly ? "perYear" : "perMonth")}</span>
          </h3>
          <p className="text-soft">{tSettings("appText")}</p>
        </div>
        <Link href={to("/android")} className="flex min-h-11 items-center font-semibold underline underline-offset-4">
          {t("seeApp")}
        </Link>
      </section>
    </>
  );
}

function Point({ isPro, children }: { isPro: boolean; children: React.ReactNode }) {
  return (
    <li className="flex gap-2.5">
      <CheckIcon size={18} weight="bold" className={`mt-1 shrink-0 ${isPro ? "text-cream" : "text-paid"}`} />
      {children}
    </li>
  );
}
