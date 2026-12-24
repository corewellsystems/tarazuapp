import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";
import { orderBill, isFinished, orderMessage, orderTones } from "@/logic/orders";
import { usePaidNow } from "@/logic/use-paid-now";
import type { Method } from "@/logic/save-bill";
import type { OrderRow } from "@/server/services/store";
import { lineTotal } from "@/shared/money";
import { callPhone, openWhatsapp } from "~/lib/app-info";
import { nameOf } from "~/lib/item-name";
import { server } from "~/lib/server";
import { useShop } from "~/lib/session";
import { useSave } from "~/lib/use-save";
import { colors } from "~/theme";
import { useQuantityText } from "~/ui/amounts";
import { Button, IconButton } from "~/ui/button";
import { ConfirmSheet } from "~/ui/confirm-sheet";
import { NumberField, SelectField } from "~/ui/field";
import { PhoneIcon, WhatsappLogoIcon } from "~/ui/icons";
import { Badge, ErrorNote, Panel } from "~/ui/layout";
import { Sheet } from "~/ui/sheet";
import { Money, T, ltr } from "~/ui/text";
import { useToast } from "~/ui/toast";
import { when } from "~/ui/when";

type OrderCardProps = { order: OrderRow; methods: Method[]; shop: { name: string; slug: string } | null; isReadOnly: boolean; onChanged: () => void };

/** One online order, with the one thing to do next. */
export function OrderCard({ order, methods, shop, isReadOnly, onChanged }: OrderCardProps) {
  const t = useTranslations("Store");
  const tCommon = useTranslations("Common");
  const tPhone = useTranslations("Phone");
  const router = useRouter();
  const toast = useToast();
  const quantity = useQuantityText();
  const { business } = useShop();
  const { save, isSaving, error } = useSave();
  const [open, setOpen] = useState<"none" | "cancel" | "deliver">("none");
  const bill = orderBill(order, business.roundTo);
  const path = `/api/v1/store/orders/${order.id}`;
  const close = () => setOpen("none");

  async function move(to: "confirmed" | "sent") {
    if (await save("PATCH", path, { to })) toast(tCommon("saved"));
    onChanged();
  }

  return (
    <Panel style={[styles.card, order.status === "new" && styles.fresh]}>
      <View style={styles.between}>
        <View>
          <T size={18} weight="semibold">
            {t("order", { number: order.serial })}
          </T>
          <T size={14} tone="soft">
            {when(order.at, true)}
          </T>
        </View>
        <Badge tone={orderTones[order.status]}>{t(`status_${order.status}`)}</Badge>
      </View>

      <View style={styles.between}>
        <View style={styles.fill}>
          <T weight="semibold">{order.customerName}</T>
          <T tone="soft">{ltr(order.phone)}</T>
          <T>
            {order.address}, {order.city}
          </T>
          {order.note && <T tone="soft">{order.note}</T>}
          {order.cancelReason && <T tone="owed">{order.cancelReason}</T>}
        </View>
        <IconButton label={tPhone("call")} icon={PhoneIcon} onPress={() => callPhone(order.phone)} />
        <IconButton label="WhatsApp" icon={WhatsappLogoIcon} onPress={() => openWhatsapp(order.phone, shop ? orderMessage(t, order, shop, server) : "")} />
      </View>

      <View style={styles.lines}>
        {order.lines.map((line, index) => (
          <Line key={index} text={`${nameOf(line)} ${quantity(line.quantity, line.unit)}`} paisa={lineTotal(line).net} />
        ))}
        {bill.tax > 0 && <Line text={t("tax")} paisa={bill.tax} />}
        {order.deliveryFee > 0 && <Line text={t("deliveryCharge")} paisa={order.deliveryFee} />}
        <View style={[styles.between, styles.total]}>
          <T weight="semibold">{tCommon("total")}</T>
          <Money paisa={bill.grandTotal} size={20} weight="bold" />
        </View>
      </View>

      <ErrorNote error={error} />
      {!isFinished(order) && !isReadOnly && (
        <View style={styles.row}>
          <Button look="quiet" label={t("cancelOrder")} onPress={() => setOpen("cancel")} />
          {order.status === "new" && <Button style={styles.fill} look="main" label={t("confirm")} disabled={isSaving} onPress={() => move("confirmed")} />}
          {order.status === "confirmed" && <Button style={styles.fill} look="main" label={t("send")} disabled={isSaving} onPress={() => move("sent")} />}
          {order.status === "sent" && <Button style={styles.fill} look="main" label={t("deliver")} onPress={() => setOpen("deliver")} />}
        </View>
      )}
      {order.saleId && <Button small label={t("seeBill")} onPress={() => router.push({ pathname: "/sales/[id]", params: { id: order.saleId! } })} />}

      <ConfirmSheet
        open={open === "cancel"}
        title={`${t("cancelOrder")}?`}
        text={t("cancelText")}
        confirmLabel={t("cancelOrder")}
        method="PATCH"
        path={path}
        body={{ to: "cancelled" }}
        onClose={close}
        onDone={onChanged}
      />
      <Sheet open={open === "deliver"} onClose={close} title={t("deliverTitle", { number: order.serial })}>
        {open === "deliver" && <DeliverForm path={path} total={bill.grandTotal} methods={methods} onClose={close} onSaved={onChanged} />}
      </Sheet>
    </Panel>
  );
}

function Line({ text, paisa }: { text: string; paisa: number }) {
  return (
    <View style={styles.between}>
      <T style={styles.fill}>{text}</T>
      <Money paisa={paisa} />
    </View>
  );
}

function DeliverForm({ path, total, methods, onClose, onSaved }: { path: string; total: number; methods: Method[]; onClose: () => void; onSaved: () => void }) {
  const t = useTranslations("Store");
  const tDelivery = useTranslations("Delivery");
  const tCommon = useTranslations("Common");
  const tErrors = useTranslations("Errors");
  const toast = useToast();
  const { save, isSaving, error } = useSave();
  const paid = usePaidNow(total, methods);

  async function submit() {
    if (!(await save("PATCH", path, { to: "delivered", payments: paid.payments }))) return;
    toast(tCommon("saved"));
    onClose();
    onSaved();
  }

  return (
    <>
      <T tone="soft">{t("deliverText")}</T>
      <View style={styles.between}>
        <T size={18} weight="semibold">
          {tCommon("total")}
        </T>
        <Money paisa={total} size={24} weight="bold" />
      </View>
      <NumberField label={tDelivery("received")} value={paid.text} onChangeText={paid.setText} error={paid.isRight ? undefined : tErrors("amountInvalid")} />
      <SelectField label={tDelivery("receivedIn")} value={paid.methodId} onChange={paid.setMethodId} options={methods.map((method) => ({ value: method.id, label: method.name }))} />
      {paid.isRight && paid.left > 0 && (
        <View style={styles.between}>
          <T weight="medium">{tDelivery("toKhata")}</T>
          <Money paisa={paid.left} tone="owed" weight="semibold" />
        </View>
      )}
      <ErrorNote error={error} />
      <Button look="main" big label={isSaving ? tCommon("saving") : t("deliver")} disabled={isSaving || !paid.isRight} onPress={submit} />
    </>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, gap: 12 },
  fresh: { borderColor: colors.creamLine, borderWidth: 2 },
  between: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 10 },
  fill: { flex: 1 },
  lines: { borderTopWidth: 1, borderColor: colors.line, paddingTop: 10, gap: 4 },
  total: { borderTopWidth: 1, borderColor: colors.line, marginTop: 6, paddingTop: 8 },
  row: { flexDirection: "row", gap: 10 },
});
