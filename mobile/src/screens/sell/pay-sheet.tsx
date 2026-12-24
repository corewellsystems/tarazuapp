import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";
import type { ApiError } from "@/lib/api";
import type { Method, PayChoice } from "@/logic/save-bill";
import { usePayment } from "@/logic/use-payment";
import { today } from "@/shared/dates";
import { formatMoney } from "@/shared/money";
import { useShop } from "~/lib/session";
import { colors, radius } from "~/theme";
import { Button } from "~/ui/button";
import { DateField, NumberField, ToggleField } from "~/ui/field";
import { ErrorNote } from "~/ui/layout";
import { BalanceBeam } from "~/ui/logo";
import { Sheet } from "~/ui/sheet";
import { Money, T } from "~/ui/text";

type PaySheetProps = {
  open: boolean;
  onClose: () => void;
  total: number;
  methods: Method[];
  customer: { name: string; creditDays: number | null } | null;
  isSaving: boolean;
  error: ApiError | null;
  hasPrinter: boolean;
  onChooseCustomer: () => void;
  onPay: (choice: PayChoice, print: boolean) => void;
};

/** For change, cards, wallets, part payments, or several of them together. */
export function PaySheet({ open, onClose, ...props }: PaySheetProps) {
  const t = useTranslations("Sale");
  return (
    <Sheet open={open} onClose={onClose} title={t("payTitle")}>
      {open && <PayForm {...props} />}
    </Sheet>
  );
}

function PayForm({ total, methods, customer, isSaving, error, hasPrinter, onChooseCustomer, onPay }: Omit<PaySheetProps, "open" | "onClose">) {
  const t = useTranslations("Sale");
  const tErrors = useTranslations("Errors");
  const { can } = useShop();
  const payment = usePayment(total, methods, customer);
  const { cash, settled } = payment;
  const problem = (method: Method) => (payment.isWrong(method) ? tErrors("amountInvalid") : undefined);
  const isReady = !isSaving && payment.isRight;

  return (
    <>
      <View style={styles.total}>
        <T size={18}>{t("total")}</T>
        <Money paisa={total} size={26} weight="bold" />
      </View>

      {cash && (
        <View style={styles.cash}>
          <NumberField label={t("cashGiven")} value={payment.text(cash)} onChangeText={(text) => payment.set(cash, text)} error={problem(cash)} />
          <View style={styles.notes}>
            <Button small label={t("exact")} onPress={payment.setExact} />
            {payment.usefulNotes.map((note) => (
              <Button key={note} small label={formatMoney(note)} onPress={() => payment.setNote(note)} />
            ))}
          </View>
        </View>
      )}

      <View style={styles.others}>
        {payment.others.map((method) => (
          <NumberField key={method.id} label={method.name} value={payment.text(method)} onChangeText={(text) => payment.set(method, text)} error={problem(method)} frameStyle={styles.other} />
        ))}
      </View>

      <View style={styles.result}>
        <BalanceBeam total={total} paid={settled.paid} width={104} />
        <View style={styles.words} accessibilityLiveRegion="polite">
          {payment.isTooMuch ? (
            <T size={17} weight="semibold" tone="owed">
              {tErrors("payment_too_much")}
            </T>
          ) : settled.balance > 0 ? (
            <Result tone="owed" text={t("goesToKhata")} paisa={settled.balance} />
          ) : settled.change > 0 ? (
            <Result tone="paid" text={t("giveBack")} paisa={settled.change} />
          ) : (
            <T size={17} weight="semibold" tone="paid">
              {t("fullyPaid")}
            </T>
          )}
        </View>
      </View>

      {payment.needsCustomer && <Button label={t("chooseCustomer")} onPress={onChooseCustomer} />}
      {settled.balance > 0 && customer && <DateField label={t("dueOn")} earliest={today()} value={payment.dueOn} onChange={payment.setDueOn} canClear />}
      {error?.code === "credit_limit" && can("parties.edit") && <ToggleField label={t("overLimit")} value={payment.overLimit} onChange={payment.setOverLimit} />}
      <ErrorNote error={error} />

      <Button look="main" big label={hasPrinter ? t("saveAndPrint") : t("saveBill")} disabled={!isReady} onPress={() => onPay(payment.choice(), hasPrinter)} />
      {hasPrinter && <Button label={t("saveBill")} disabled={!isReady} onPress={() => onPay(payment.choice(), false)} />}
    </>
  );
}

function Result({ tone, text, paisa }: { tone: "paid" | "owed"; text: string; paisa: number }) {
  return (
    <>
      <T size={17} weight="semibold" tone={tone}>
        {text}
      </T>
      <Money paisa={paisa} size={24} weight="bold" tone={tone} />
    </>
  );
}

const styles = StyleSheet.create({
  total: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" },
  cash: { gap: 8 },
  notes: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  others: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  other: { flexGrow: 1, flexBasis: "45%" },
  result: { flexDirection: "row", alignItems: "center", gap: 18, backgroundColor: colors.canvas, borderRadius: radius.large, padding: 14 },
  words: { flex: 1 },
});
