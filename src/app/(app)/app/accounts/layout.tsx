import { getTranslations } from "next-intl/server";
import { Tabs } from "@/components/app/tabs";
import { PageHeader } from "@/components/ui/layout";
import { pageContext } from "@/server/page";

export default async function AccountsLayout({ children }: LayoutProps<"/app/accounts">) {
  const context = await pageContext("accounts.manage", "accounts");
  const t = await getTranslations("Accounts");
  return (
    <>
      <p className="hidden text-lg font-semibold print:block">{context.business.name}</p>
      <div className="no-print">
        <PageHeader title={t("title")} text={t("text")} />
      </div>
      <Tabs
        label={t("title")}
        tabs={[
          { href: "/app/accounts", text: t("balanceSheet") },
          { href: "/app/accounts/trial-balance", text: t("trialBalance") },
          { href: "/app/reports/profit-loss", text: t("profitLoss") },
          { href: "/app/accounts/cash-flow", text: t("cashFlow") },
          { href: "/app/accounts/journal", text: t("journal") },
        ]}
      />
      {children}
    </>
  );
}
