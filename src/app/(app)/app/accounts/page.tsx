import { getTranslations } from "next-intl/server";
import { BalanceBeam } from "@/components/balance-beam";
import { Panel } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { pageContext } from "@/server/page";
import { getBalanceSheet, type AccountRow } from "@/server/services/accounts";
import { AccountLink } from "./account-name";
import { AsOf, readDay } from "./as-of";

export default async function BalanceSheetPage({ searchParams }: PageProps<"/app/accounts">) {
  const context = await pageContext("accounts.manage", "accounts");
  const to = readDay(await searchParams);
  const sheet = await getBalanceSheet(context, to);
  const t = await getTranslations("Accounts");

  return (
    <>
      <AsOf title={t("balanceSheet")} to={to} />
      <div className="mb-5 flex flex-col items-center">
        <BalanceBeam total={sheet.totalAssets} paid={sheet.totalLiabilities + sheet.totalEquity} className="h-24" />
        <p className="font-medium text-paid">{t("balanced")}</p>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Panel title={t("type_asset")}>
          <Rows rows={sheet.assets} />
          <Total amount={sheet.totalAssets} text={t("type_asset")} />
        </Panel>
        <Panel title={t("owedAndShare")}>
          <Rows title={t("type_liability")} rows={sheet.liabilities} />
          <Rows title={t("type_equity")} rows={sheet.equity} />
          <Total amount={sheet.totalLiabilities + sheet.totalEquity} text={t("owedAndShare")} />
        </Panel>
      </div>
    </>
  );
}

function Rows({ title, rows }: { title?: string; rows: AccountRow[] }) {
  if (rows.length === 0) return null;
  return (
    <div className="py-2">
      {title && <h3 className="px-5 pt-2 text-sm text-soft">{title}</h3>}
      <dl>
        {rows.map((row) => (
          <div key={row.account} className="flex justify-between gap-6 px-5 py-2">
            <dt>
              <AccountLink {...row} />
            </dt>
            <dd>
              <Money paisa={row.balance} />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Total({ text, amount }: { text: string; amount: number }) {
  return (
    <p className="flex items-baseline justify-between gap-6 border-t-2 border-ink px-5 py-4">
      <span className="font-semibold">{text}</span>
      <Money paisa={amount} className="text-xl font-bold" />
    </p>
  );
}
