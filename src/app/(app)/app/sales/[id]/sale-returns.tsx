"use client";

import { useTranslations } from "next-intl";
import { useShop } from "@/components/app/shop";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Badge, Panel } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { When } from "@/components/ui/when";
import type { SaleDetail } from "@/server/services/sales";

export function SaleReturns({ returns }: { returns: SaleDetail["returns"] }) {
  const t = useTranslations("Sale");
  const tCommon = useTranslations("Common");
  const { can } = useShop();
  return (
    <Panel title={t("returns")} className="min-w-72 flex-1">
      <ul className="divide-y divide-line">
        {returns.map((one) => (
          <li key={one.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
            <span>
              <When at={one.at} time />
              {one.reason && <span className="block text-sm text-soft">{one.reason}</span>}
            </span>
            <Money paisa={one.total} className={`font-semibold ${one.cancelledAt ? "text-soft line-through" : ""}`} />
            {one.cancelledAt ? (
              <Badge tone="bad">{tCommon("cancelled")}</Badge>
            ) : (
              can("sales.cancel") && (
                <ConfirmButton size="small" title={t("cancelReturn")} text={t("cancelReturnText")} confirmLabel={t("cancelReturn")} path={`/api/v1/returns/${one.id}/cancel`} asksReason>
                  {t("cancelReturn")}
                </ConfirmButton>
              )
            )}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
