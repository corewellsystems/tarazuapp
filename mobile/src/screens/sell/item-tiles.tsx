import { memo, useDeferredValue, useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslations } from "use-intl";
import { barcodesOf, categoriesOf, itemFor, searchItems } from "@/logic/find-items";
import type { CatalogItem } from "@/server/services/items";
import { formatQuantity } from "@/shared/money";
import { nameOf } from "~/lib/item-name";
import { colors, radius } from "~/theme";
import { IconButton } from "~/ui/button";
import { ScanIcon, XIcon } from "~/ui/icons";
import { Empty, Notice } from "~/ui/layout";
import { Picture } from "~/ui/picture";
import { Scan } from "~/ui/scan";
import { SearchBox } from "~/ui/search-box";
import { Money, T } from "~/ui/text";
import { Chips } from "~/ui/field";

type ItemTilesProps = { items: CatalogItem[]; onPick: (item: CatalogItem, packId: string | null) => void; bottom: number };

/** Finds an item by camera, name or tapping. The camera stays open, for one item after another. */
export function ItemTiles({ items, onPick, bottom }: ItemTilesProps) {
  const t = useTranslations("Sale");
  const tCommon = useTranslations("Common");
  const tPhone = useTranslations("Phone");
  const router = useRouter();
  const [text, setText] = useState("");
  const [category, setCategory] = useState("");
  const [isScanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState<string>();
  const [missing, setMissing] = useState("");
  const search = useDeferredValue(text);

  const categories = useMemo(() => categoriesOf(items), [items]);
  const codes = useMemo(() => barcodesOf(items), [items]);
  const found = useMemo(() => searchItems(items, search, category), [items, search, category]);

  function pick(item: CatalogItem, packId: string | null) {
    onPick(item, packId);
    setText("");
    setMissing("");
  }

  /** A typed or scanned code. A Bluetooth scanner types like a keyboard, and ends with Enter. */
  function enter(code: string) {
    const meant = itemFor(items, codes, code);
    if (meant === "none") setMissing(code.trim());
    else if (meant) pick(meant.item, meant.packId);
    if (isScanning) setScanned(meant && meant !== "none" ? tPhone("scanAdded", { item: nameOf(meant.item) }) : tPhone("scanUnknown", { code }));
  }

  if (items.length === 0) return <Empty text={t("noItems")} button={t("addItems")} onPress={() => router.push("/items/edit")} />;

  return (
    <View style={styles.all}>
      <View style={styles.top}>
        <View style={styles.search}>
          <SearchBox
            label={t("scan")}
            value={text}
            onChangeText={(next) => {
              setText(next);
              setMissing("");
            }}
            onSubmit={() => enter(text)}
          />
          <IconButton
            boxed
            label={t("scanCamera")}
            icon={isScanning ? XIcon : ScanIcon}
            size={26}
            style={styles.scan}
            onPress={() => {
              setScanned(undefined);
              setScanning(!isScanning);
            }}
          />
        </View>
        {isScanning && <Scan onCode={enter} note={scanned} />}
        {missing !== "" && !isScanning && <Notice tone="bad">{t("notFound", { text: missing })}</Notice>}
      </View>
      <FlatList
        data={found}
        numColumns={2}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        columnWrapperStyle={styles.pair}
        contentContainerStyle={[styles.tiles, { paddingBottom: bottom }]}
        initialNumToRender={12}
        ListHeaderComponent={
          categories.length > 0 ? <Chips isOneLine options={[{ value: "", label: tCommon("all") }, ...categories.map((one) => ({ value: one, label: one }))]} value={category} onChange={setCategory} /> : undefined
        }
        ListEmptyComponent={
          <T center tone="soft" style={styles.none}>
            {tCommon("nothingFound")}
          </T>
        }
        renderItem={({ item }) => <Tile item={item} onPick={pick} />}
      />
    </View>
  );
}

const Tile = memo(function Tile({ item, onPick }: { item: CatalogItem; onPick: (item: CatalogItem, packId: null) => void }) {
  const t = useTranslations("Sale");
  return (
    <Pressable accessibilityRole="button" onPress={() => onPick(item, null)} style={({ pressed }) => [styles.tile, pressed && styles.pressed]}>
      <View style={styles.tileTop}>
        {item.imageKey && <Picture pictureKey={item.imageKey} style={styles.picture} />}
        <T weight="medium" numberOfLines={2} style={styles.name}>
          {nameOf(item)}
        </T>
      </View>
      <View style={styles.tileEnd}>
        <Money paisa={item.salePrice} weight="semibold" />
        {item.tracksStock && (
          <T size={13} tone={item.stock <= 0 ? "owed" : "soft"}>
            {item.stock <= 0 ? t("outOfStock") : t("left", { count: formatQuantity(item.stock) })}
          </T>
        )}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  all: { flex: 1 },
  top: { padding: 12, paddingBottom: 4, gap: 10 },
  search: { flexDirection: "row", gap: 8 },
  scan: { width: 54, height: 54 },
  tiles: { padding: 12, paddingTop: 6, gap: 9 },
  pair: { gap: 9 },
  tile: { flex: 1, maxWidth: "50%", minHeight: 96, justifyContent: "space-between", gap: 8, padding: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.large },
  pressed: { borderColor: colors.ink, backgroundColor: colors.canvas },
  tileTop: { flexDirection: "row", gap: 9 },
  tileEnd: { flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", columnGap: 8 },
  picture: { width: 44, height: 44, borderRadius: radius.small },
  name: { flex: 1 },
  none: { paddingVertical: 32 },
});
