import { useEffect, useEffectEvent, useState } from "react";
import type { Shop } from "@/components/app/shop-from";
import type { ReceiptData } from "@/components/receipt/receipt-data";
import type { ApiError } from "@/lib/api";
import type { CatalogItem } from "@/server/services/items";
import type { PartyRow } from "@/server/services/parties";
import { formatMoney } from "@/shared/money";
import { changeShelf } from "@/shared/shelf";
import { allCash, allUdhaar, billToSend, receiptOfBill, type Correcting, type Method, type PayChoice } from "./save-bill";
import { useBill } from "./use-bill";
import type { SendResult, WaitingBill } from "./waiting-bills";

export type SellData = { items: CatalogItem[]; methods: Method[]; customers: PartyRow[] };

type SellingInput = {
  data: SellData;
  shop: Shop;
  correcting?: Correcting;
  send: (bill: WaitingBill) => Promise<SendResult>;
  onSaved: (receipt: ReceiptData, shouldPrint: boolean) => void;
};

/** Everything that happens on the sale screen, from the first item to the saved bill. */
export function useSelling({ data, shop, correcting, send, onSaved }: SellingInput) {
  const bill = useBill(shop.business.roundTo);
  const [items, setItems] = useState(data.items);
  const [loaded, setLoaded] = useState(data.items);
  const [replaces, setReplaces] = useState(correcting);
  const [isSaving, setSaving] = useState(false);
  const [failure, setFailure] = useState<{ error: ApiError; lines: unknown } | null>(null);
  /** A sale that waits until someone agrees to sell more than the stock. */
  const [unsure, setUnsure] = useState<{ sell: () => void } | null>(null);
  if (data.items !== loaded) {
    setLoaded(data.items);
    setItems(data.items);
  }

  const { lines, party, totals } = bill;
  const cash = data.methods.find((method) => method.kind === "cash");
  const canSave = lines.length > 0 && !isSaving && !bill.wrongDiscount && !bill.wrongCharges;
  const setError = (error: ApiError | null) => setFailure(error && { error, lines });

  // Opens the old bill once, when someone came here to correct it.
  const openCorrecting = useEffectEvent(() => {
    if (correcting) bill.open(correcting.content, items);
  });
  useEffect(() => openCorrecting(), []);

  async function save(choice: PayChoice, shouldPrint: boolean, customer = party, isSure = false) {
    if (!canSave) return;
    const [short] = bill.shortages;
    if (short && !shop.business.allowNegativeStock) return setError({ code: "not_enough_stock", details: { item: short.item.name } });
    // Shops that do not enter their stock sell from zero all day, so only going past a real number asks.
    if (!isSure && bill.shortages.some(({ item }) => item.stock > 0)) {
      return setUnsure({ sell: () => void save(choice, shouldPrint, customer, true) });
    }
    setSaving(true);
    setError(null);

    const sold = { bill, shop, choice, customer };
    const sent = billToSend(sold, replaces?.id ?? null);
    const result = await send(sent);
    setSaving(false);
    setUnsure(null);
    if ("error" in result) return setError(result.error);

    const receipt = receiptOfBill(sold, data.methods, sent, result);
    // Keeps the stock on the tiles right until the list is loaded again.
    setItems((old) => changeShelf(old, bill.content().lines, "sell"));
    bill.clear();
    onSaved(receipt, shouldPrint);
  }

  return {
    bill,
    items,
    cash,
    canSave,
    isSaving,
    save,
    payCash: (shouldPrint: boolean) => cash && save(allCash(totals.grandTotal, cash), shouldPrint),
    payLater: (customer = party) => save(allUdhaar, true, customer),
    /** A message about the bill goes away as soon as its items change. */
    error: failure?.lines === lines ? failure.error : null,
    setError,
    unsure,
    forgetUnsure: () => setUnsure(null),
    /** The old bill that this one takes the place of. */
    replaces,
    stopCorrecting: () => setReplaces(undefined),
    /** What a held bill is called in the list. */
    label: () => (party?.name ?? `${lines[0]!.item.name}, ${formatMoney(totals.grandTotal)}`).slice(0, 80),
  };
}
