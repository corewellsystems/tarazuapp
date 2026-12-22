import { getTranslations } from "next-intl/server";
import { ExportButton } from "@/components/app/export-button";
import { Empty, Panel, Table } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { pageContext } from "@/server/page";
import { getTrialBalance, type BuiltInAccount } from "@/server/services/accounts";
import { AccountLink } from "../account-name";
import { AsOf, readDay } from "../as-of";

export default async function TrialBalancePage({ searchParams }: PageProps<"/app/accounts/trial-balance">) {
  const context = await pageContext("accounts.manage", "accounts");
  const to = readDay(await searchParams);
  const rows = await getTrialBalance(context, to);
  const t = await getTranslations("Accounts");
  const tCommon = await getTranslations("Common");
  const side = (balance: number, sign: 1 | -1) => Math.max(balance * sign, 0);
  const total = (sign: 1 | -1) => rows.reduce((sum, row) => sum + side(row.balance, sign), 0);

  return (
    <>
      <AsOf title={t("trialBalance")} to={to} />
      <Panel>
        {rows.length === 0 ? (
          <Empty text={t("empty")} />
        ) : (
          <Table
            rows={rows}
            rowKey={(row) => row.account}
            columns={[
              { title: t("account"), cell: (row) => <AccountLink {...row} /> },
              { title: t("accountType"), wideOnly: true, cell: (row) => <span className="text-soft">{t(`type_${row.type}`)}</span> },
              { title: t("debit"), number: true, cell: (row) => row.balance > 0 && <Money paisa={row.balance} /> },
              { title: t("credit"), number: true, cell: (row) => row.balance < 0 && <Money paisa={-row.balance} /> },
            ]}
            footer={[tCommon("total"), "", <Money key="debit" paisa={total(1)} />, <Money key="credit" paisa={total(-1)} />]}
          />
        )}
      </Panel>
      <div className="no-print mt-4">
        <ExportButton
          fileName={`${t("trialBalance")} ${to}`}
          columns={[
            { title: t("account"), kind: "text" },
            { title: t("debit"), kind: "money" },
            { title: t("credit"), kind: "money" },
          ]}
          rows={rows.map((row) => [row.name ?? t(`account_${row.account as BuiltInAccount}`), side(row.balance, 1), side(row.balance, -1)])}
        />
      </div>
    </>
  );
}
