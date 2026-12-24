import { useEffect, useState } from "react";
import { BackHandler, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslations } from "use-intl";
import { uuidv7 } from "uuidv7";
import type { ReceiptData } from "@/components/receipt/receipt-data";
import type { Correcting } from "@/logic/save-bill";
import type { BillContent } from "@/logic/use-bill";
import { useSelling, type SellData } from "@/logic/use-selling";
import { keepAnswer, keptAnswer } from "~/lib/device";
import { useOutbox } from "~/lib/outbox";
import { savedPrinter, usePrinter } from "~/lib/printer";
import { callApi } from "~/lib/server";
import { useShop } from "~/lib/session";
import { colors, radius } from "~/theme";
import { IconButton } from "~/ui/button";
import { StackIcon } from "~/ui/icons";
import { Notice, TopBar } from "~/ui/layout";
import { OutboxStatus } from "~/ui/outbox-status";
import { PartySheet } from "~/ui/party-sheet";
import { Money, T } from "~/ui/text";
import { useToast } from "~/ui/toast";
import { BillView } from "./bill-view";
import { HeldSheet } from "./held-sheet";
import { ItemTiles } from "./item-tiles";
import { PaySheet } from "./pay-sheet";
import { SavedSheet } from "./saved-sheet";
import { ShortStockSheet } from "./short-stock-sheet";

type SellScreenProps = {
  data: SellData;
  correcting?: Correcting;
  /** After every saved bill, to read the stock again. */
  onSold: () => void;
  /** After a corrected bill, when the cashier goes on to the next customer. */
  onCorrected?: () => void;
};
type Open = "none" | "pay" | "held" | "customer" | "udhaar" | "payCustomer";

/** Scan, then one button. Everything else is there, but out of the way. */
export function SellScreen({ data, correcting, onSold, onCorrected }: SellScreenProps) {
  const t = useTranslations("Sale");
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const shop = useShop();
  const outbox = useOutbox();
  const printer = usePrinter();
  const [hasPrinter] = useState(() => savedPrinter() !== null);
  const [open, setOpen] = useState<Open>("none");
  const [isBillShown, setBillShown] = useState(false);
  const [saved, setSaved] = useState<ReceiptData | null>(null);

  const selling = useSelling({
    data,
    shop,
    correcting,
    send: outbox.send,
    onSaved(receipt, shouldPrint) {
      setOpen("none");
      setSaved(receipt);
      // Without a chosen printer nothing opens by itself. The button is still there.
      if (shouldPrint && hasPrinter) void printer.print(receipt);
      if (!receipt.isOffline) onSold();
    },
  });
  const { bill, error, unsure, replaces } = selling;
  const { totals, party, lines } = bill;
  useUnfinishedBill(selling.bill, data, `unfinished ${shop.branch.id}`, !correcting);

  useEffect(() => {
    if (!isBillShown) return;
    const watch = BackHandler.addEventListener("hardwareBackPress", () => {
      setBillShown(false);
      return true;
    });
    return () => watch.remove();
  }, [isBillShown]);

  function startNext() {
    setSaved(null);
    setBillShown(false);
    if (replaces) onCorrected?.();
  }

  const payLater = (customer = party) => (customer ? void selling.payLater(customer) : setOpen("udhaar"));

  async function hold() {
    const result = await callApi("POST", "/api/v1/sales/held", { id: uuidv7(), label: selling.label(), content: bill.content() });
    if (result.error) return selling.setError(result.error);
    bill.clear();
    setBillShown(false);
    toast(t("heldSaved"));
  }

  return (
    <View style={styles.all}>
      <TopBar
        title={t("title")}
        actions={
          <>
            <OutboxStatus />
            <IconButton label={t("held")} icon={StackIcon} onPress={() => setOpen("held")} />
          </>
        }
      />
      {replaces && <Notice style={styles.correcting}>{t("correcting", { number: replaces.number })}</Notice>}
      <ItemTiles items={selling.items} onPick={bill.add} bottom={lines.length > 0 ? insets.bottom + 92 : insets.bottom + 16} />

      {lines.length > 0 && !isBillShown && (
        <Pressable accessibilityRole="button" onPress={() => setBillShown(true)} style={({ pressed }) => [styles.show, { bottom: insets.bottom + 12 }, pressed && styles.pressed]}>
          <T size={17} weight="semibold" tone="white">
            {`${t("viewBill")} (${lines.length})`}
          </T>
          <Money paisa={totals.grandTotal} size={20} weight="bold" tone="white" />
        </Pressable>
      )}
      {isBillShown && (
        <BillView
          selling={selling}
          error={open === "none" ? error : null}
          onClose={() => setBillShown(false)}
          onCustomer={() => setOpen("customer")}
          onUdhaar={() => payLater()}
          onOther={() => setOpen("pay")}
          onHold={hold}
        />
      )}

      <PaySheet
        open={open === "pay" || open === "payCustomer"}
        onClose={() => setOpen("none")}
        total={totals.grandTotal}
        methods={data.methods}
        customer={party}
        isSaving={selling.isSaving}
        error={error}
        hasPrinter={hasPrinter}
        onChooseCustomer={() => setOpen("payCustomer")}
        onPay={selling.save}
      />
      <PartySheet
        open={open === "customer" || open === "udhaar" || open === "payCustomer"}
        onClose={() => setOpen(open === "payCustomer" ? "pay" : "none")}
        title={t("chooseCustomer")}
        parties={data.customers}
        onPick={(picked) => {
          bill.setParty(picked);
          if (open === "udhaar") payLater(picked);
        }}
      />
      <ShortStockSheet open={unsure !== null} shortages={bill.shortages} isSaving={selling.isSaving} onBack={selling.forgetUnsure} onSell={() => unsure?.sell()} />
      <HeldSheet open={open === "held"} onClose={() => setOpen("none")} onOpen={(content) => bill.open(content, selling.items)} />
      <SavedSheet receipt={saved} isPrinting={printer.isPrinting} error={printer.error} onPrint={printer.print} onNext={startNext} />
    </View>
  );
}

/** Keeps the open bill on the phone, so a call, an empty battery or the back button never loses it. */
function useUnfinishedBill(bill: ReturnType<typeof useSelling>["bill"], data: SellData, name: string, isWanted: boolean) {
  const { lines, party, extras } = bill;
  const [isOpened, setOpened] = useState(false);

  useEffect(() => {
    if (!isWanted) return;
    if (isOpened) return keepAnswer(name, lines.length > 0 ? bill.content() : null);
    const kept = keptAnswer<BillContent>(name);
    if (kept) bill.open(kept, data.items);
    setOpened(true);
    // Only what is on the bill matters here. The rest is made anew on every drawing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines, party, extras, isOpened, isWanted, name]);
}

const styles = StyleSheet.create({
  all: { flex: 1, backgroundColor: colors.canvas },
  correcting: { marginHorizontal: 12, marginTop: 12 },
  show: { position: "absolute", start: 12, end: 12, minHeight: 62, borderRadius: radius.large, backgroundColor: colors.ink, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, gap: 12 },
  pressed: { opacity: 0.85 },
});
