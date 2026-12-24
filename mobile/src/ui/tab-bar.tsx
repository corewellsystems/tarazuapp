import type { BottomTabBarProps } from "expo-router/js-tabs";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslations } from "use-intl";
import { phoneLinks } from "@/components/app/nav";
import { useNewOrders } from "~/lib/new-orders";
import { useShop } from "~/lib/session";
import { colors, creamBox } from "~/theme";
import { CountBadge } from "./button";
import { StorefrontIcon } from "./icons";
import { T } from "./text";

/** The same places as at the bottom of the website on a phone, with "New sale" in the middle. */
const routeOf: Record<string, string> = { home: "index", khata: "khata", itemsShort: "items", more: "more" };

export function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const t = useTranslations("Nav");
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { can } = useShop();
  const { count } = useNewOrders();
  const links = phoneLinks.filter((link) => !link.permission || can(link.permission));
  const middle = Math.ceil(links.length / 2);

  const place = (link: (typeof links)[number]) => {
    const name = routeOf[link.text]!;
    const route = state.routes.find((one) => one.name === name)!;
    const isOpen = state.routes[state.index] === route;
    return (
      <Pressable key={name} accessibilityRole="tab" accessibilityState={{ selected: isOpen }} style={styles.place} onPress={() => navigateToTab(route.key)}>
        <View>
          <link.icon size={25} color={isOpen ? colors.ink : colors.soft} weight={isOpen ? "fill" : "regular"} />
          {link.text === "more" && count > 0 && <CountBadge count={count} style={styles.badge} />}
        </View>
        <T size={12} weight={isOpen ? "semibold" : "normal"} tone={isOpen ? "ink" : "soft"} oneLine>
          {t(link.text)}
        </T>
      </Pressable>
    );
  };

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom }]}>
      {links.slice(0, middle).map(place)}
      {can("sales.create") && (
        <Pressable accessibilityRole="button" style={styles.place} onPress={() => router.push("/sell")}>
          <View style={styles.sell}>
            <StorefrontIcon size={28} color={colors.ink} />
          </View>
          <T size={12} weight="semibold" oneLine>
            {t("sell")}
          </T>
        </Pressable>
      )}
      {links.slice(middle).map(place)}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "flex-end", backgroundColor: colors.surface, borderTopWidth: 1, borderColor: colors.line, paddingHorizontal: 4 },
  place: { flex: 1, minWidth: 0, alignItems: "center", justifyContent: "flex-end", paddingTop: 8, paddingBottom: 6, gap: 1 },
  sell: { ...creamBox, width: 58, height: 58, borderRadius: 29, alignItems: "center", justifyContent: "center", marginTop: -26 },
  badge: { position: "absolute", top: -6, start: 14 },
});
