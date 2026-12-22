import { CheckCircleIcon, CircleIcon, MoneyIcon, NotebookIcon, ShoppingCartSimpleIcon, StorefrontIcon } from "@phosphor-icons/react/ssr";
import type { Icon } from "@phosphor-icons/react";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { Quantity } from "@/components/app/quantity";
import { SalesBars } from "@/components/app/sales-bars";
import { Figure, Panel } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { pageContext } from "@/server/page";
import { getHome, type HomeNumbers } from "@/server/services/reports";
import { today } from "@/shared/dates";
import type { Permission } from "@/shared/permissions";

type Action = { href: string; text: "sale" | "purchase" | "khata" | "expense"; icon: Icon; permission: Permission; isMain?: boolean };

const actions: Action[] = [
  { href: "/app/sell", text: "sale", icon: StorefrontIcon, permission: "sales.create", isMain: true },
  { href: "/app/purchases/new", text: "purchase", icon: ShoppingCartSimpleIcon, permission: "purchases.manage" },
  { href: "/app/khata", text: "khata", icon: NotebookIcon, permission: "parties.view" },
  { href: "/app/money", text: "expense", icon: MoneyIcon, permission: "expenses.manage" },
];

export default async function HomePage() {
  const context = await pageContext();
  const home = await getHome(context, today());
  const t = await getTranslations("Dashboard");
  const sees = (permission: Permission) => context.permissions.includes(permission);
  const isSetUp = Object.values(home.has).every(Boolean);

  return (
    <>
      <h1 className="mb-5 text-2xl font-semibold">{t("hello", { name: context.user.name.split(" ")[0]! })}</h1>

      <nav aria-label={t("hello", { name: "" })} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {actions
          .filter((action) => sees(action.permission))
          .map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className={`flex min-h-24 items-center gap-4 rounded-2xl border px-5 text-lg font-semibold shadow-card transition-colors ${action.isMain ? "border-brass bg-brass hover:border-brass-deep hover:bg-brass-deep" : "border-line bg-surface hover:border-ink"}`}
            >
              <action.icon size={32} className="shrink-0" />
              {t(action.text)}
            </Link>
          ))}
      </nav>

      {!isSetUp && sees("items.edit") && <FirstSteps has={home.has} />}

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Figure label={t("todaySales")} note={t("bills", { count: home.today.bills })}>
          <Money paisa={home.today.sales} />
        </Figure>
        {home.today.profit !== null && (
          <Figure label={t("todayProfit")} tone={home.today.profit < 0 ? "bad" : undefined}>
            <Money paisa={home.today.profit} />
          </Figure>
        )}
        {home.cashInHand !== null && (
          <Figure label={t("cashInHand")}>
            <Money paisa={home.cashInHand} />
          </Figure>
        )}
        {home.toReceive !== null && (
          <Figure label={t("toReceive")}>
            <Money paisa={home.toReceive} />
          </Figure>
        )}
      </div>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[3fr_2fr]">
        {sees("reports.view") && (
          <Panel>
            {home.week.some((day) => day.sales > 0) ? <SalesBars days={home.week} /> : <p className="px-5 py-12 text-center text-soft">{t("noSalesYet")}</p>}
          </Panel>
        )}
        {sees("items.view") && <LowStock home={home} />}
      </div>
    </>
  );
}

async function LowStock({ home }: { home: HomeNumbers }) {
  const t = await getTranslations("Dashboard");
  return (
    <Panel
      title={t("runningLow")}
      action={
        home.lowStockCount > home.lowStock.length && (
          <Link href="/app/items?show=low" className="text-sm font-medium underline underline-offset-4">
            {t("seeAll", { count: home.lowStockCount })}
          </Link>
        )
      }
    >
      {home.lowStock.length === 0 ? (
        <p className="px-5 py-8 text-center text-soft">{t("nothingLow")}</p>
      ) : (
        <ul className="divide-y divide-line">
          {home.lowStock.map((item) => (
            <li key={item.id}>
              <Link href={`/app/items/${item.id}`} className="flex min-h-12 items-center justify-between gap-4 px-5 py-2 hover:bg-canvas/60">
                {item.name}
                <span className={item.stock <= 0 ? "text-owed" : ""}>
                  <Quantity value={item.stock} unit={item.unit} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

const steps = [
  { key: "items", href: "/app/items/new" },
  { key: "sales", href: "/app/sell" },
  { key: "customers", href: "/app/khata" },
  { key: "suppliers", href: "/app/khata?side=suppliers" },
  { key: "purchases", href: "/app/purchases/new" },
] as const;

/** Shows a new shop what to do, and goes away when it is all done. */
async function FirstSteps({ has }: { has: HomeNumbers["has"] }) {
  const t = await getTranslations("Dashboard");
  return (
    <Panel className="mt-5 p-5">
      <h2 className="text-lg font-semibold">{t("stepsTitle")}</h2>
      <p className="text-soft">{t("stepsText")}</p>
      <ol className="mt-3 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
        {steps.map((step) => {
          const isDone = has[step.key];
          return (
            <li key={step.key}>
              <Link href={step.href} className={`flex min-h-12 items-center gap-3 rounded-xl border px-4 ${isDone ? "border-transparent bg-paid-tint" : "border-line hover:border-ink"}`}>
                {isDone ? <CheckCircleIcon size={22} weight="fill" className="text-paid" /> : <CircleIcon size={22} className="text-soft" />}
                <span className={isDone ? "text-soft line-through" : "font-medium"}>{t(`step_${step.key}`)}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}
