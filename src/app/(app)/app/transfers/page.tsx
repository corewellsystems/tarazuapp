import { getTranslations } from "next-intl/server";
import { Quantity } from "@/components/app/quantity";
import { LinkButton } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Badge, Empty, PageHeader, Panel } from "@/components/ui/layout";
import { When } from "@/components/ui/when";
import { pageContext } from "@/server/page";
import { listTransfers } from "@/server/services/stock";

export default async function TransfersPage() {
  const context = await pageContext("stock.transfer", "transfers");
  const transfers = await listTransfers(context);
  const t = await getTranslations("Transfer");
  const tCommon = await getTranslations("Common");
  const hasOther = context.branches.length > 1;

  return (
    <>
      <PageHeader title={t("title")}>
        {hasOther && !context.isReadOnly && (
          <LinkButton look="main" href="/app/transfers/new">
            {t("add")}
          </LinkButton>
        )}
      </PageHeader>
      <Panel>
        {transfers.length === 0 ? (
          <Empty text={t(hasOther ? "empty" : "oneBranch")}>{!hasOther && <LinkButton href="/app/settings/branches">{t("addBranch")}</LinkButton>}</Empty>
        ) : (
          <ul className="divide-y divide-line">
            {transfers.map((transfer) => (
              <li key={transfer.id} className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 px-5 py-4">
                <div>
                  <p className="font-semibold">
                    {t("number")} {transfer.serial}: {transfer.from} → {transfer.to}
                  </p>
                  <p className="text-sm text-soft">
                    <When at={transfer.at} time /> {transfer.person && `· ${transfer.person}`} {transfer.note && `· ${transfer.note}`}
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {transfer.lines.map((line) => (
                      <li key={line.item}>
                        <Badge>
                          {line.item}: <Quantity value={line.quantity} unit={line.unit} />
                        </Badge>
                      </li>
                    ))}
                  </ul>
                </div>
                {transfer.cancelledAt ? (
                  <Badge tone="bad">{tCommon("cancelled")}</Badge>
                ) : (
                  !context.isReadOnly && (
                    <ConfirmButton size="small" title={`${t("cancel")}?`} text={t("cancelText")} confirmLabel={t("cancel")} path={`/api/v1/stock/transfers/${transfer.id}/cancel`} asksReason>
                      {t("cancel")}
                    </ConfirmButton>
                  )
                )}
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
