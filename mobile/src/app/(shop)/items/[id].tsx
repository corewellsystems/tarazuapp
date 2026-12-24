import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";
import { adjustForm } from "@/logic/stock-form";
import type { items as itemTexts } from "@/messages/items";
import type { getItem, Movement } from "@/server/services/items";
import type { Unit } from "@/shared/units";
import { nameOf } from "~/lib/item-name";
import { isUrdu } from "~/lib/language";
import { openLink } from "~/lib/open-link";
import { useShop } from "~/lib/session";
import { useLoad } from "~/lib/use-load";
import { colors, radius } from "~/theme";
import { useQuantityText } from "~/ui/amounts";
import { Button, IconButton } from "~/ui/button";
import { Figure, Figures } from "~/ui/figure";
import { BarcodeIcon, PencilSimpleIcon, PlusIcon } from "~/ui/icons";
import { Empty, LoadState, Page, Panel, Row, TopBar } from "~/ui/layout";
import { Picture } from "~/ui/picture";
import { RecordSheet } from "~/ui/record-sheet";
import { Money, T } from "~/ui/text";
import { when } from "~/ui/when";

type Item = Awaited<ReturnType<typeof getItem>>;

/** One item: its price, what is left of it, and why that number is what it is. */
export default function ItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = useTranslations("Items");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const shop = useShop();
  const quantity = useQuantityText();
  const { data: item, error, isLoading, reload } = useLoad<Item>(`/api/v1/items/${id}`);
  const [isAdjusting, setAdjusting] = useState(false);

  if (!item) {
    return (
      <>
        <TopBar title={t("item")} />
        <Page>
          <LoadState data={item} error={error} reload={reload} />
        </Page>
      </>
    );
  }

  const canEdit = shop.can("items.edit") && !shop.isReadOnly;
  const canAdjust = shop.can("stock.adjust") && !shop.isReadOnly && item.tracksStock;
  const total = item.stock.reduce((sum, one) => sum + one.quantity, 0);
  const about = [isUrdu ? item.name : item.nameUr, item.category, item.brand].filter(Boolean).join(" · ");

  return (
    <>
      <TopBar title={nameOf(item)} actions={canEdit && <IconButton label={tCommon("edit")} icon={PencilSimpleIcon} onPress={() => router.push({ pathname: "/items/edit", params: { id: item.id } })} />} />
      <Page onRefresh={reload} isLoading={isLoading} footer={canAdjust && <Button look="main" big label={t("adjust")} onPress={() => setAdjusting(true)} />}>
        <LoadState data={item} error={error} reload={reload} />
        {(item.imageKey || about) && (
          <View style={styles.about}>
            {item.imageKey && <Picture pictureKey={item.imageKey} style={styles.picture} />}
            <T tone="soft" style={styles.fill}>
              {about}
            </T>
          </View>
        )}
        <Figures>
          <Figure label={t("stock")} text={item.tracksStock ? quantity(total, item.unit) : "–"} tone={item.tracksStock && total <= item.lowStockAt ? "owed" : "ink"} />
          <Figure label={t("salePrice")} paisa={item.salePrice} />
          {item.value !== null && <Figure label={t("value")} paisa={item.value} />}
        </Figures>

        {item.stock.length > 1 && (
          <Panel title={t("branches")}>
            {item.stock.map((one, index) => (
              <Row key={one.branchId} isFirst={index === 0} title={one.branch} end={<T>{quantity(one.quantity, item.unit)}</T>} />
            ))}
          </Panel>
        )}
        {item.packs.length > 0 && (
          <Panel title={t("packs")}>
            {item.packs.map((pack, index) => (
              <Row key={pack.id} isFirst={index === 0} title={pack.name} text={quantity(pack.size, item.unit)} end={<Money paisa={pack.salePrice} weight="semibold" />} />
            ))}
          </Panel>
        )}
        <Panel title={t("history")}>
          {item.movements.length === 0 ? (
            <Empty text={t("noHistory")} />
          ) : (
            item.movements.map((row, index) => <MovementRow key={`${row.documentId}-${row.quantity}-${row.branch}`} row={row} unit={item.unit} isFirst={index === 0} />)
          )}
        </Panel>
        {item.barcodes[0] && <Button icon={BarcodeIcon} label={t("labels")} onPress={() => openLink(`/app/items/${item.id}`)} />}
        {canEdit && !item.parentId && <Button icon={PlusIcon} label={t("addVariant")} onPress={() => router.push({ pathname: "/items/edit", params: { of: item.id } })} />}
      </Page>
      <RecordSheet
        open={isAdjusting}
        title={t("adjust")}
        onClose={() => setAdjusting(false)}
        onSaved={reload}
        {...adjustForm({ say: t, common: tCommon, itemId: item.id, stock: item.stock.find((one) => one.branchId === shop.branch.id)?.quantity ?? 0, seesCost: shop.can("cost.view") })}
      />
    </>
  );
}

function MovementRow({ row, unit, isFirst }: { row: Movement; unit: Unit; isFirst: boolean }) {
  const t = useTranslations("Items");
  const router = useRouter();
  const shop = useShop();
  const quantity = useQuantityText();
  const open = {
    sale: shop.can("sales.view") ? () => router.push({ pathname: "/sales/[id]", params: { id: row.documentId } }) : undefined,
    purchase: shop.can("purchases.manage") ? () => router.push({ pathname: "/page", params: { path: `/app/purchases/${row.documentId}` } }) : undefined,
  }[row.kind];
  return (
    <Row
      isFirst={isFirst}
      title={row.kind === "adjustment" ? t(`reason_${row.detail}` as keyof typeof itemTexts) : t(`move_${row.kind}` as keyof typeof itemTexts)}
      text={when(row.at, true)}
      onPress={open}
      end={
        <View style={styles.end}>
          <T weight="semibold" tone={row.quantity < 0 ? "owed" : "paid"}>
            {quantity(row.quantity, unit, { signed: true })}
          </T>
          <T size={13} tone="soft">
            {t("after")} {quantity(row.after, unit)}
          </T>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  about: { flexDirection: "row", alignItems: "center", gap: 14 },
  picture: { width: 84, height: 84, borderRadius: radius.normal, backgroundColor: colors.surface },
  fill: { flex: 1 },
  end: { alignItems: "flex-end" },
});
