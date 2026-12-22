"use client";

import { useTranslations } from "next-intl";
import { uuidv7 } from "uuidv7";
import { useShop } from "@/components/app/shop";
import { RecordDialog, type FieldSpec } from "@/components/ui/record-form";
import type { Button } from "@/components/ui/button";

export type SavedParty = {
  id: string;
  name: string;
  phone: string | null;
  address: string | null;
  area: string | null;
  isCustomer: boolean;
  isSupplier: boolean;
  openingBalance: number;
  creditLimit: number | null;
  creditDays: number | null;
  priceListId: string | null;
  active: boolean;
};

type PartyDialogProps = {
  saved?: SavedParty;
  side?: "customer" | "supplier";
  priceLists: { id: string; name: string }[];
  buttonProps?: React.ComponentProps<typeof Button>;
  onSaved?: (party: { id: string; name: string }) => void;
};

/** Adds or changes a customer or supplier. */
export function PartyDialog({ saved, side = "customer", priceLists, buttonProps, onSaved }: PartyDialogProps) {
  const t = useTranslations("Khata");
  const tCommon = useTranslations("Common");
  const { has } = useShop();
  const title = saved ? saved.name : t(side === "customer" ? "addCustomer" : "addSupplier");

  const fields: FieldSpec[] = [
    { name: "name", label: t("name"), required: true },
    { name: "phone", label: t("phone"), kind: "phone", half: true },
    { name: "area", label: t("area"), half: true },
    { name: "address", label: t("address") },
    { name: "openingAmount", label: t("openingAmount"), hint: t("openingAmountHint"), kind: "money", half: true },
    {
      name: "openingSide",
      label: t("openingSide"),
      kind: "select",
      half: true,
      required: true,
      options: [
        { value: "they_owe", label: t("side_they_owe") },
        { value: "we_owe", label: t("side_we_owe") },
      ],
    },
    { name: "creditLimit", label: t("creditLimit"), kind: "money", half: true },
    { name: "creditDays", label: t("creditDays"), kind: "number", half: true },
    ...(has("price_lists") && priceLists.length
      ? [{ name: "priceListId", label: t("priceList"), kind: "select" as const, options: priceLists.map((list) => ({ value: list.id, label: list.name })) }]
      : []),
    { name: "isCustomer", label: t("isCustomer"), kind: "toggle", half: true },
    { name: "isSupplier", label: t("isSupplier"), kind: "toggle", half: true },
    ...(saved ? [{ name: "active", label: t("isActive"), kind: "toggle" as const }] : []),
  ];

  return (
    <RecordDialog
      title={title}
      button={saved ? tCommon("edit") : title}
      buttonProps={buttonProps}
      path="/api/v1/parties"
      initial={
        saved
          ? { ...saved, openingAmount: Math.abs(saved.openingBalance) || null, openingSide: saved.openingBalance < 0 ? "we_owe" : "they_owe" }
          : { isCustomer: side === "customer", isSupplier: side === "supplier", openingSide: side === "customer" ? "they_owe" : "we_owe" }
      }
      toBody={(values) => ({ active: true, priceListId: null, ...values, id: saved?.id ?? uuidv7() })}
      fields={fields}
      onSaved={({ id }: { id: string }, values) => onSaved?.({ id, name: String(values.name) })}
    />
  );
}
