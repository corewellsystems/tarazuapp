"use client";

import { useTranslations } from "next-intl";
import { useShop } from "@/components/app/shop";
import { RecordDialog } from "@/components/ui/record-form";
import type { Button } from "@/components/ui/button";
import { partyForm, type SavedParty, type Side } from "@/logic/khata-forms";

type PartyDialogProps = {
  saved?: SavedParty;
  side?: Side;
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

  return (
    <RecordDialog
      title={title}
      button={saved ? tCommon("edit") : title}
      buttonProps={buttonProps}
      {...partyForm({ say: t, saved, side, priceLists: has("price_lists") ? priceLists : [] })}
      onSaved={({ id }: { id: string }, values) => onSaved?.({ id, name: String(values.name) })}
    />
  );
}
