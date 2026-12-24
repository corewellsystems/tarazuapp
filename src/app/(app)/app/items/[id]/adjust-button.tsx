"use client";

import { useTranslations } from "next-intl";
import { useShop } from "@/components/app/shop";
import { RecordDialog } from "@/components/ui/record-form";
import { adjustForm } from "@/logic/stock-form";

export function AdjustButton({ itemId, stock }: { itemId: string; stock: number }) {
  const t = useTranslations("Items");
  const tCommon = useTranslations("Common");
  const { can } = useShop();
  return <RecordDialog title={t("adjust")} button={t("adjust")} {...adjustForm({ say: t, common: tCommon, itemId, stock, seesCost: can("cost.view") })} />;
}
