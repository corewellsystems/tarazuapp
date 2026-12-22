"use client";

import { CheckIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { LinkButton } from "@/components/ui/button";
import { Money } from "@/components/ui/money";
import { planDetails, plans, type Feature, type Plan } from "@/shared/plans";

const names = { basic: "planBasic", mid: "planMid", pro: "planPro" } as const;
const about = { basic: "planBasicFor", mid: "planMidFor", pro: "planProFor" } as const;

/** Not sold until it works. */
const notYet: Feature[] = ["ai_data"];

/** Prices and limits come from the same file the system uses, so they can never disagree. */
export function Plans() {
  const t = useTranslations("Home");
  const tSettings = useTranslations("Settings");
  const tNav = useTranslations("Nav");
  const [isYearly, setYearly] = useState(false);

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
              <h3 className="text-xl font-semibold">{tSettings(names[plan])}</h3>
              <p className={isPro ? "text-white/75" : "text-soft"}>{t(about[plan])}</p>
              <p className="mt-5">
                <Money paisa={isYearly ? details.yearlyPrice : details.monthlyPrice} className="text-2xl font-bold" />{" "}
                <span className={isPro ? "text-white/75" : "text-soft"}>{tSettings(isYearly ? "perYear" : "perMonth")}</span>
              </p>
              <ul className="mt-5 flex-1 space-y-2">
                <Point isPro={isPro}>{tSettings("usersCount", { count: details.users })}</Point>
                <Point isPro={isPro}>{tSettings("branchesCount", { count: details.branches })}</Point>
                {previous && <li className={`pt-2 text-sm ${isPro ? "text-white/75" : "text-soft"}`}>{t("plus", { plan: tSettings(names[previous]) })}</li>}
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
    </>
  );
}

function Point({ isPro, children }: { isPro: boolean; children: React.ReactNode }) {
  return (
    <li className="flex gap-2.5">
      <CheckIcon size={18} weight="bold" className={`mt-1 shrink-0 ${isPro ? "text-brass" : "text-paid"}`} />
      {children}
    </li>
  );
}
