"use client";

import { useTranslations } from "next-intl";
import { uuidv7 } from "uuidv7";
import { useShop } from "@/components/app/shop";
import { RecordDialog } from "@/components/ui/record-form";
import { formatQuantity } from "@/shared/money";

const reasons = ["count", "damaged", "lost", "own_use", "found"] as const;

export function AdjustButton({ itemId, stock }: { itemId: string; stock: number }) {
  const t = useTranslations("Items");
  const tCommon = useTranslations("Common");
  const { can } = useShop();
  const isCount = (values: Record<string, unknown>) => values.reason === "count";

  return (
    <RecordDialog
      title={t("adjust")}
      button={t("adjust")}
      path="/api/v1/stock/adjustments"
      initial={{ reason: "count" }}
      toBody={({ counted, changed, ...values }) => ({ ...values, id: uuidv7(), itemId, quantity: counted ?? changed })}
      fields={[
        { name: "reason", label: t("adjustWhy"), kind: "select", required: true, options: reasons.map((reason) => ({ value: reason, label: t(`reason_${reason}`) })) },
        { name: "counted", label: t("counted"), hint: `${t("stock")}: ${formatQuantity(stock)}`, kind: "quantity", required: true, showIf: isCount },
        { name: "changed", label: t("howMany"), kind: "quantity", required: true, showIf: (values) => !isCount(values) },
        ...(can("cost.view") ? [{ name: "unitCost", label: t("openingCost"), kind: "money" as const, showIf: (values: Record<string, unknown>) => values.reason === "found" }] : []),
        { name: "note", label: tCommon("note") },
      ]}
    />
  );
}
