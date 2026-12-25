import { CheckIcon, MinusIcon } from "@phosphor-icons/react/ssr";
import { useTranslations } from "next-intl";
import { Money } from "@/components/ui/money";
import { planNames } from "@/lib/plan-name";
import { planPrice } from "@/shared/money";
import { features, notYet, planDetails, planHas, plans, type Plan } from "@/shared/plans";

/** Every plan side by side, read from the same list the system obeys. */
export function PlanTable() {
  const t = useTranslations("Home");
  const tNav = useTranslations("Nav");
  const tSettings = useTranslations("Settings");
  const tCommon = useTranslations("Common");
  const has = (isIn: boolean) => (
    <>
      {isIn ? <CheckIcon size={20} weight="bold" className="mx-auto text-paid" /> : <MinusIcon size={20} className="mx-auto text-soft" />}
      <span className="sr-only">{tCommon(isIn ? "yes" : "no")}</span>
    </>
  );
  const rows: [name: string, value: (plan: Plan) => React.ReactNode][] = [
    [tSettings("monthly"), (plan) => <Money paisa={planPrice({ plan, withApp: false }, "month")} className="font-semibold" />],
    [tSettings("yearly"), (plan) => <Money paisa={planPrice({ plan, withApp: false }, "year")} />],
    [t("tableUsers"), (plan) => planDetails[plan].users],
    [t("tableBranches"), (plan) => planDetails[plan].branches],
    [t("everyPlanList"), () => has(true)],
    ...features.filter((feature) => !notYet.includes(feature)).map((feature): (typeof rows)[number] => [tNav(`feature_${feature}`), (plan) => has(planHas(plan, feature))]),
  ];
  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-surface">
      <table className="w-full text-center max-sm:text-sm">
        <thead className="bg-ink text-white">
          <tr>
            <th scope="col" className="w-2/5 px-4 py-3 text-start font-semibold sm:px-6">
              {t("tablePlan")}
            </th>
            {plans.map((plan) => (
              <th key={plan} scope="col" className="px-1 py-3 font-semibold sm:px-4">
                {tSettings(planNames[plan])}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map(([name, value]) => (
            <tr key={name}>
              <th scope="row" className="px-4 py-3 text-start font-normal sm:px-6">
                {name}
              </th>
              {plans.map((plan) => (
                <td key={plan} className="px-1 py-3 sm:px-4">
                  {value(plan)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
