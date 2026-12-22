"use client";

import { useTranslations } from "next-intl";
import { useShop } from "@/components/app/shop";
import { useShopKinds } from "@/components/auth/shop-kinds";
import { Panel } from "@/components/ui/layout";
import { RecordForm } from "@/components/ui/record-form";
import { useToast } from "@/components/ui/toast";
import { formatMoney } from "@/shared/money";

export function ShopForm() {
  const t = useTranslations("Settings");
  const tAccount = useTranslations("Account");
  const tCommon = useTranslations("Common");
  const toast = useToast();
  const { business } = useShop();

  return (
    <Panel title={t("shop")} className="max-w-2xl">
      <div className="p-5">
        <RecordForm
          method="PATCH"
          path="/api/v1/business"
          initial={{ ...business, roundTo: String(business.roundTo) }}
          toBody={(values) => ({ ...values, roundTo: Number(values.roundTo) })}
          onSaved={() => toast(tCommon("saved"))}
          fields={[
            { name: "name", label: tAccount("shopName"), required: true, half: true },
            { name: "nameUr", label: t("shopNameUr"), half: true },
            { name: "kind", label: tAccount("shopKind"), kind: "select", options: useShopKinds(), required: true, half: true },
            { name: "phone", label: tAccount("shopPhone"), kind: "phone", required: true, half: true },
            { name: "city", label: tAccount("city"), required: true, half: true },
            { name: "taxNumber", label: t("taxNumber"), kind: "code", half: true },
            { name: "address", label: t("address") },
            {
              name: "receiptLanguage",
              label: t("receiptLanguage"),
              kind: "select",
              required: true,
              half: true,
              options: [
                { value: "en", label: "English" },
                { value: "ur", label: "اردو" },
              ],
            },
            {
              name: "receiptSize",
              label: t("receiptSize"),
              kind: "select",
              required: true,
              half: true,
              options: [
                { value: "80", label: t("size80") },
                { value: "58", label: t("size58") },
                { value: "a4", label: t("sizeA4") },
              ],
            },
            { name: "receiptNote", label: t("receiptNote") },
            {
              name: "roundTo",
              label: t("roundTo"),
              kind: "select",
              required: true,
              half: true,
              options: [
                { value: "1", label: t("roundNone") },
                ...[100, 500, 1000].map((paisa) => ({ value: String(paisa), label: formatMoney(paisa) })),
              ],
            },
            {
              name: "grouping",
              label: t("grouping"),
              kind: "select",
              required: true,
              half: true,
              options: [
                { value: "thousand", label: formatMoney(12_500_000, "thousand") },
                { value: "lakh", label: formatMoney(12_500_000, "lakh") },
              ],
            },
            { name: "allowNegativeStock", label: t("negativeStock"), hint: t("negativeStockHint"), kind: "toggle" },
          ]}
        />
      </div>
    </Panel>
  );
}
