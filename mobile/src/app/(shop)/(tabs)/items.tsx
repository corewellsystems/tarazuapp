import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";
import type { ItemRow } from "@/server/services/items";
import { planHas } from "@/shared/plans";
import { nameOf } from "~/lib/item-name";
import { openLink } from "~/lib/open-link";
import { useShop } from "~/lib/session";
import { useLoad } from "~/lib/use-load";
import { useSettled } from "~/lib/use-settled";
import { colors, radius } from "~/theme";
import { useQuantityText } from "~/ui/amounts";
import { Button, IconButton } from "~/ui/button";
import { Chips } from "~/ui/field";
import { MicrosoftExcelLogoIcon, PlusIcon, TagIcon } from "~/ui/icons";
import { Empty, LoadState, Row, TopBar } from "~/ui/layout";
import { ListPage } from "~/ui/list-page";
import { Picture } from "~/ui/picture";
import { SearchBox } from "~/ui/search-box";
import { Money, T } from "~/ui/text";

type Show = "all" | "low" | "off";

/** Every item with its price and what is left of it. */
export default function ItemsScreen() {
  const t = useTranslations("Items");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const shop = useShop();
  // The home screen opens this list with only the items that are running out.
  const { show = "all" } = useLocalSearchParams<{ show?: Show }>();
  const [typed, setTyped] = useState("");
  const search = useSettled(typed);
  const { data, error, isLoading, reload } = useLoad<ItemRow[]>(`/api/v1/items?${new URLSearchParams({ show, search })}`, search !== "");
  const quantity = useQuantityText();
  const canEdit = shop.can("items.edit") && !shop.isReadOnly;
  const add = () => router.push("/items/edit");

  return (
    <>
      <TopBar title={t("title")} hasBack={false} actions={canEdit && <IconButton label={t("add")} icon={PlusIcon} onPress={add} />} />
      <ListPage
        rows={data ?? []}
        rowKey={(item) => item.id}
        onRefresh={reload}
        isLoading={isLoading}
        top={
          <>
            <LoadState data={data} error={error} reload={reload} />
            <SearchBox label={t("find")} value={typed} onChangeText={setTyped} />
            <Chips
              value={show}
              onChange={(next) => router.setParams({ show: next as Show })}
              options={[
                { value: "all", label: t("showAll") },
                { value: "low", label: t("showLow") },
                { value: "off", label: t("showOff") },
              ]}
            />
            {canEdit && (
              <View style={styles.tools}>
                <Button small icon={MicrosoftExcelLogoIcon} label={t("import")} onPress={() => openLink("/app/items/import")} style={styles.tool} />
                {planHas(shop.plan, "price_lists") && <Button small icon={TagIcon} label={t("priceLists")} onPress={() => openLink("/app/items/price-lists")} style={styles.tool} />}
              </View>
            )}
          </>
        }
        empty={
          !data ? <Empty text="…" /> : search || show !== "all" ? <Empty text={tCommon("nothingFound")} /> : <Empty text={t("empty")} button={canEdit ? t("add") : undefined} onPress={add} />
        }
        renderRow={(item, isFirst) => {
          const isLow = item.tracksStock && item.stock <= item.lowStockAt;
          return (
            <Row
              isFirst={isFirst}
              title={nameOf(item)}
              text={item.category ?? undefined}
              start={item.imageKey ? <Picture pictureKey={item.imageKey} style={styles.picture} /> : undefined}
              end={
                <View style={styles.end}>
                  <Money paisa={item.salePrice} weight="semibold" />
                  {item.tracksStock && (
                    <T size={14} tone={isLow ? "owed" : "soft"} weight={isLow ? "semibold" : "normal"}>
                      {quantity(item.stock, item.unit)}
                    </T>
                  )}
                </View>
              }
              onPress={() => router.push({ pathname: "/items/[id]", params: { id: item.id } })}
            />
          );
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  picture: { width: 44, height: 44, borderRadius: radius.small, backgroundColor: colors.canvas },
  end: { alignItems: "flex-end" },
  tools: { flexDirection: "row", gap: 10 },
  tool: { flex: 1 },
});
