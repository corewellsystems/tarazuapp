import { useTranslations } from "use-intl";
import { partyForm, type SavedParty, type Side } from "@/logic/khata-forms";
import { useShop } from "~/lib/session";
import { useLoad } from "~/lib/use-load";
import { RecordSheet } from "~/ui/record-sheet";

type PartyFormProps = { open: boolean; saved?: SavedParty; side?: Side; onClose: () => void; onSaved: () => void };

/** Adds or changes a customer or supplier. */
export function PartyForm({ saved, side = "customer", ...sheet }: PartyFormProps) {
  const t = useTranslations("Khata");
  const shop = useShop();
  const { data } = useLoad<{ id: string; name: string }[]>("/api/v1/price-lists");
  const priceLists = shop.has("price_lists") && shop.can("items.view") ? (data ?? []) : [];
  return <RecordSheet title={saved ? saved.name : t(side === "customer" ? "addCustomer" : "addSupplier")} {...partyForm({ say: t, saved, side, priceLists })} {...sheet} />;
}
