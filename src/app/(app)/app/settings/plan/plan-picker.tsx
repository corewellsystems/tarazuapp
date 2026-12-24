"use client";

import { CheckIcon, DeviceMobileIcon, WhatsappLogoIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button, LinkButton } from "@/components/ui/button";
import { Panel } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { planNames } from "@/lib/plan-name";
import { planPrice } from "@/shared/money";
import { planDetails, plans, type Feature, type Plan, type PlanOrder, type PlanPeriod } from "@/shared/plans";
import { PayDialog, type Platform } from "./pay-dialog";

/** The mobile app in this shop. */
type AppState = {
  isOn: boolean;
  isPaid: boolean;
  /** Until when, in words. */
  status: string | null;
  canPayAlone: boolean;
  /** A WhatsApp chat with us that asks for the app. */
  askLink: string | null;
};

export function PlanPicker({ current, platform, app }: { current: Plan | null; platform: Platform; app: AppState }) {
  const t = useTranslations("Settings");
  const tNav = useTranslations("Nav");
  const [period, setPeriod] = useState<PlanPeriod>("month");
  const [paying, setPaying] = useState<PlanOrder | null>(null);
  const each = t(period === "month" ? "perMonth" : "perYear");

  /** Only what a plan adds on top of the one before it. */
  const extras = (plan: Plan): Feature[] => {
    const before = plans[plans.indexOf(plan) - 1];
    return planDetails[plan].features.filter((feature) => !before || !planDetails[before].features.includes(feature));
  };

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{t("choosePlan")}</h2>
        <div role="group" aria-label={t("choosePlan")} className="inline-flex rounded-xl border border-line bg-surface p-1">
          {(["month", "year"] as const).map((one) => (
            <button
              key={one}
              type="button"
              aria-pressed={period === one}
              onClick={() => setPeriod(one)}
              className={`min-h-10 rounded-lg px-3.5 text-sm font-medium ${period === one ? "bg-ink text-white" : "text-soft hover:text-ink"}`}
            >
              {t(one === "month" ? "monthly" : "yearly")}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <Panel key={plan} className={`flex flex-col p-5 ${plan === current ? "ring-2 ring-ink" : ""}`}>
            <h3 className="text-lg font-semibold">{t(planNames[plan])}</h3>
            <p className="mt-1">
              <Money paisa={planPrice({ plan, withApp: false }, period)} className="text-xl font-semibold" /> <span className="text-sm text-soft">{each}</span>
            </p>
            <ul className="mt-4 mb-5 flex-1 space-y-1.5">
              <PlanPoint>{t("usersCount", { count: planDetails[plan].users })}</PlanPoint>
              <PlanPoint>{t("branchesCount", { count: planDetails[plan].branches })}</PlanPoint>
              {extras(plan).map((feature) => (
                <PlanPoint key={feature}>{tNav(`feature_${feature}`)}</PlanPoint>
              ))}
            </ul>
            <Button look={plan === "pro" ? "main" : "second"} onClick={() => setPaying({ plan, withApp: app.isPaid })}>
              {t("payTitle", { plan: t(planNames[plan]) })}
            </Button>
          </Panel>
        ))}
      </div>

      <Panel className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-4 p-5">
        <DeviceMobileIcon size={36} className="shrink-0" />
        <div className="min-w-56 flex-1">
          <h3 className="text-lg font-semibold">
            {t("mobileApp")}: + <Money paisa={planPrice({ plan: null, withApp: true }, period)} /> <span className="text-sm font-normal text-soft">{each}</span>
          </h3>
          <p className="text-soft">{t("appText")}</p>
          {app.status && <p className={`mt-1 font-medium ${app.isOn ? "text-paid" : ""}`}>{app.status}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          {app.isOn && app.askLink && (
            <LinkButton href={app.askLink} target="_blank" rel="noopener">
              <WhatsappLogoIcon size={20} />
              {t("appGet")}
            </LinkButton>
          )}
          {app.canPayAlone && <Button onClick={() => setPaying({ plan: null, withApp: true })}>{t("appPay")}</Button>}
        </div>
      </Panel>

      {paying && <PayDialog chosen={paying} period={period} platform={platform} onClose={() => setPaying(null)} />}
    </section>
  );
}

function PlanPoint({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2">
      <CheckIcon size={18} weight="bold" className="mt-1 shrink-0 text-paid" />
      {children}
    </li>
  );
}
