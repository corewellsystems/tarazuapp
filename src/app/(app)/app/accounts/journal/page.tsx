import { getTranslations } from "next-intl/server";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Badge, Empty, Panel } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { When } from "@/components/ui/when";
import { pageContext } from "@/server/page";
import { listJournal, listWritableAccounts } from "@/server/services/accounts";
import { AccountName } from "../account-name";
import { AddAccount, JournalButton } from "./journal-form";

export default async function JournalPage() {
  const context = await pageContext("accounts.manage", "accounts");
  const [entries, accounts] = await Promise.all([listJournal(context), listWritableAccounts(context)]);
  const t = await getTranslations("Accounts");

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-soft">{t("journalText")}</p>
        {!context.isReadOnly && (
          <div className="flex flex-wrap gap-2.5">
            <AddAccount />
            <JournalButton accounts={accounts} />
          </div>
        )}
      </div>
      {entries.length === 0 ? (
        <Panel>
          <Empty text={t("journalEmpty")} />
        </Panel>
      ) : (
        <div className="space-y-4">
          {entries.map((entry) => (
            <Panel key={entry.id} className={entry.cancelledAt ? "opacity-60" : ""}>
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                <p>
                  <span className="font-semibold">{entry.note}</span>
                  <span className="block text-sm text-soft">
                    {entry.serial}, <When at={entry.day} />, {entry.person}
                  </span>
                </p>
                {entry.cancelledAt ? (
                  <Badge tone="bad">{t("cancelEntry")}</Badge>
                ) : (
                  !context.isReadOnly && (
                    <ConfirmButton look="quiet" size="small" title={`${t("cancelEntry")}?`} text={t("cancelText")} confirmLabel={t("cancelEntry")} path={`/api/v1/accounts/journal/${entry.id}/cancel`} asksReason>
                      {t("cancelEntry")}
                    </ConfirmButton>
                  )
                )}
              </div>
              <table className="w-full border-t border-line">
                <thead className="sr-only">
                  <tr>
                    <th>{t("account")}</th>
                    <th>{t("debit")}</th>
                    <th>{t("credit")}</th>
                  </tr>
                </thead>
                <tbody>
                  {entry.lines.map((line, index) => (
                    <tr key={index}>
                      <td className={`py-2 ${line.credit ? "ps-12" : "ps-5"}`}>
                        <AccountName {...line} />
                      </td>
                      <td className="px-3 py-2 text-end">{line.debit > 0 && <Money paisa={line.debit} />}</td>
                      <td className="py-2 pe-5 text-end">{line.credit > 0 && <Money paisa={line.credit} />}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Panel>
          ))}
        </div>
      )}
    </>
  );
}
