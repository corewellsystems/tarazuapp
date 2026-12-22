import { getTranslations } from "next-intl/server";
import { DateRange } from "@/components/app/filters";
import { PrintButton } from "@/components/app/print-button";
import { Empty, Panel, Table } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { When } from "@/components/ui/when";
import { pageContext } from "@/server/page";
import { getAccountLedger, type LedgerLine } from "@/server/services/accounts";
import { period } from "@/server/services/inputs";
import type { accounts } from "@/messages/accounts";
import { monthOf, today } from "@/shared/dates";
import { AccountName } from "../account-name";

/** Every entry of one account, with its running balance. */
export default async function LedgerPage({ searchParams }: PageProps<"/app/accounts/ledger">) {
  const context = await pageContext("accounts.manage", "accounts");
  const params = await searchParams;
  const days = period.safeParse(params).data ?? { from: monthOf(today()), to: today() };
  const { account, name, lines } = await getAccountLedger(context, String(params.account ?? ""), days);
  const t = await getTranslations("Accounts");

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">
          {t("ledger")}: <AccountName account={account} name={name} />
        </h2>
        <div className="no-print flex flex-wrap items-center gap-3">
          <DateRange {...days} />
          <PrintButton />
        </div>
      </div>
      <Panel>
        {lines.length === 0 ? (
          <Empty text={t("empty")} />
        ) : (
          <Table<LedgerLine & { key: number }>
            rows={lines.map((line, key) => ({ ...line, key }))}
            rowKey={(line) => String(line.key)}
            columns={[
              { title: t("day"), cell: (line) => <When at={line.at} /> },
              {
                title: t("kind"),
                cell: (line) => (
                  <>
                    {t(`kind_${line.kind}` as keyof typeof accounts)}
                    {line.note && <span className="block text-sm text-soft">{line.note}</span>}
                  </>
                ),
              },
              { title: t("debit"), number: true, cell: (line) => line.debit > 0 && <Money paisa={line.debit} /> },
              { title: t("credit"), number: true, cell: (line) => line.credit > 0 && <Money paisa={line.credit} /> },
              { title: t("balance"), number: true, cell: (line) => <Money paisa={line.balance} className="font-semibold" /> },
            ]}
          />
        )}
      </Panel>
    </>
  );
}
