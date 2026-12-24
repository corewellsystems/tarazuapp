import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { useTranslations } from "use-intl";
import type { Bill, BillLine } from "@/logic/use-bill";
import { amountText, discountText, formatMoney, formatQuantity, lineTotal, parseDiscount, parseMoney, parseQuantity } from "@/shared/money";
import { sellsInParts } from "@/shared/units";
import { nameOf } from "~/lib/item-name";
import { useShop } from "~/lib/session";
import { colors, radius } from "~/theme";
import { useQuantityText } from "~/ui/amounts";
import { IconButton } from "~/ui/button";
import { NumberField, SelectField } from "~/ui/field";
import { CaretDownIcon, MinusIcon, PlusIcon, TrashIcon } from "~/ui/icons";
import { Money, T, fontOf, ltr } from "~/ui/text";

export function BillLines({ bill }: { bill: Bill }) {
  const t = useTranslations("Sale");
  if (bill.lines.length === 0) {
    return (
      <T center tone="soft" style={{ padding: 36 }}>
        {t("empty")}
      </T>
    );
  }
  return bill.lines.map((line, index) => <Line key={line.key} line={line} bill={bill} isFirst={index === 0} />);
}

function Line({ line, bill, isFirst }: { line: BillLine; bill: Bill; isFirst: boolean }) {
  const t = useTranslations("Sale");
  const tItems = useTranslations("Items");
  const quantityText = useQuantityText();
  const { can } = useShop();
  const [isOpen, setOpen] = useState(false);

  const { item } = line;
  const name = nameOf(item);
  const pack = item.packs.find((one) => one.id === line.packId);
  const isShort = bill.shortages.some((one) => one.item.id === item.id);
  const hasParts = !pack && sellsInParts(item.unit);
  const unit = pack?.name ?? tItems(`short_${item.unit}`);
  const total = lineTotal({ unitPrice: line.unitPrice, quantity: line.quantity, discount: line.discount ?? undefined });

  function step(by: number) {
    const next = line.quantity + by;
    if (next <= 0) bill.remove(line.key);
    else bill.change(line.key, { quantity: next });
  }

  return (
    <View style={[styles.line, !isFirst && styles.border]}>
      <View style={styles.row}>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: isOpen }} onPress={() => setOpen(!isOpen)} style={styles.fill}>
          <T weight="medium">{name}</T>
          <View style={styles.price}>
            <T size={14} tone="soft">
              {`${ltr(formatMoney(line.unitPrice))} / ${unit}`}
            </T>
            <CaretDownIcon size={14} color={colors.soft} weight="bold" style={isOpen && styles.up} />
          </View>
        </Pressable>
        <View style={styles.end}>
          <Money paisa={total.net} weight="semibold" />
          {total.discount > 0 && <Money paisa={total.gross} size={13} tone="soft" style={styles.old} />}
        </View>
      </View>

      <View style={styles.row}>
        <IconButton boxed label={t("less", { item: name })} icon={MinusIcon} size={20} onPress={() => step(-1000)} />
        <NumberBox
          label={t("quantity")}
          text={formatQuantity(line.quantity)}
          read={(text) => {
            const quantity = parseQuantity(text);
            return quantity && (hasParts || quantity % 1000 === 0) ? quantity : null;
          }}
          onChange={(quantity) => bill.change(line.key, { quantity })}
        />
        <IconButton boxed label={t("more", { item: name })} icon={PlusIcon} size={20} onPress={() => step(1000)} />
        <T size={14} tone="soft" oneLine style={styles.fill}>
          {unit}
        </T>
        <IconButton label={t("removeItem", { item: name })} icon={TrashIcon} size={21} tone="soft" onPress={() => bill.remove(line.key)} />
      </View>

      {isShort && (
        <T size={14} weight="medium" tone="owed" style={styles.short}>
          {item.stock > 0 ? t("onlyLeft", { count: quantityText(item.stock, item.unit) }) : t("outOfStock")}
        </T>
      )}

      {isOpen && (
        <View style={styles.more}>
          {item.packs.length > 0 && (
            <SelectField
              label={t("soldAs")}
              value={line.packId ?? ""}
              onChange={(packId) => bill.changePack(line.key, packId || null)}
              options={[{ value: "", label: t("single", { unit: tItems(`unit_${item.unit}`) }) }, ...item.packs.map((one) => ({ value: one.id, label: `${one.name} (${formatQuantity(one.size)})` }))]}
            />
          )}
          <View style={styles.fields}>
            <TextChange
              key={`price-${line.packId}-${line.unitPrice}`}
              label={t("price")}
              editable={can("sales.discount")}
              start={amountText(line.unitPrice)}
              read={parseMoney}
              onChange={(unitPrice) => bill.change(line.key, { unitPrice })}
            />
            <TextChange
              label={t("lineDiscount")}
              keyboardType="default"
              editable={can("sales.discount")}
              hint={t("discountHint")}
              start={discountText(line.discount)}
              read={(text) => {
                const discount = parseDiscount(text);
                return discount === undefined ? null : { discount };
              }}
              onChange={({ discount }) => bill.change(line.key, { discount })}
            />
          </View>
        </View>
      )}
    </View>
  );
}

/** A small box for the quantity. A wrong number goes back to the last right one. */
function NumberBox(props: { label: string; text: string; read: (text: string) => number | null; onChange: (value: number) => void }) {
  const [typed, setTyped] = useState<string | null>(null);
  return (
    <TextInput
      accessibilityLabel={props.label}
      keyboardType="decimal-pad"
      selectTextOnFocus
      maxFontSizeMultiplier={1.25}
      value={typed ?? props.text}
      onChangeText={(text) => {
        setTyped(text);
        const value = props.read(text);
        if (value) props.onChange(value);
      }}
      onBlur={() => setTyped(null)}
      style={styles.number}
    />
  );
}

/** A box that changes the bill when it is left, and says so when it is not a number. */
function TextChange<Value>(props: { label: string; hint?: string; start: string; editable: boolean; keyboardType?: "default" | "decimal-pad"; read: (text: string) => Value | null; onChange: (value: Value) => void }) {
  const tErrors = useTranslations("Errors");
  const [text, setText] = useState(props.start);
  const value = props.read(text);
  return (
    <NumberField
      frameStyle={styles.fill}
      label={props.label}
      hint={props.hint}
      error={value === null ? tErrors("amountInvalid") : undefined}
      value={text}
      editable={props.editable}
      keyboardType={props.keyboardType ?? "decimal-pad"}
      onChangeText={setText}
      onBlur={() => value !== null && text !== props.start && props.onChange(value)}
    />
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, minWidth: 0 },
  line: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  border: { borderTopWidth: 1, borderColor: colors.line },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  fields: { flexDirection: "row", gap: 10 },
  price: { flexDirection: "row", alignItems: "center", gap: 5 },
  up: { transform: [{ rotate: "180deg" }] },
  end: { alignItems: "flex-end" },
  old: { textDecorationLine: "line-through" },
  number: { width: 74, height: 46, borderWidth: 1, borderColor: colors.lineStrong, borderRadius: radius.normal, textAlign: "center", fontFamily: fontOf("semibold"), fontSize: 17, color: colors.ink, padding: 0 },
  short: { backgroundColor: colors.owedTint, borderRadius: radius.small, paddingHorizontal: 12, paddingVertical: 5 },
  more: { gap: 12, paddingBottom: 4 },
});
