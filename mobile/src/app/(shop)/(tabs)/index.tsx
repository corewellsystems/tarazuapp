import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslations } from "use-intl";
import type { HomeNumbers } from "@/server/services/reports";
import { daysUntil, writeDate } from "@/shared/dates";
import { warnDays } from "@/shared/plans";
import { locale } from "~/lib/language";
import { useNewOrders } from "~/lib/new-orders";
import { openLink } from "~/lib/open-link";
import { useShop } from "~/lib/session";
import { useLoad } from "~/lib/use-load";
import { colors, creamBox, radius } from "~/theme";
import { useQuantityText } from "~/ui/amounts";
import { Button } from "~/ui/button";
import { Figure, Figures } from "~/ui/figure";
import { CheckCircleIcon, CircleIcon, MoneyIcon, NotebookIcon, ShoppingCartSimpleIcon, StorefrontIcon, type Icon } from "~/ui/icons";
import { LoadState, Notice, Page, Panel, Row } from "~/ui/layout";
import { Logo } from "~/ui/logo";
import { OutboxStatus } from "~/ui/outbox-status";
import { SalesBars } from "~/ui/sales-bars";
import { T } from "~/ui/text";

/** The first screen: one big button to sell, then today in a few numbers. */
export default function HomeScreen() {
  const t = useTranslations("Dashboard");
  const tNav = useTranslations("Nav");
  const tPhone = useTranslations("Phone");
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const quantityText = useQuantityText();
  const shop = useShop();
  const { count: newOrders } = useNewOrders();
  const { data: home, error, isLoading, reload } = useLoad<HomeNumbers>("/api/v1/home");
  const isNewShop = home && shop.can("items.edit") && !Object.values(home.has).every(Boolean);

  return (
    <>
      <View style={[styles.top, { paddingTop: insets.top }]}>
        <View style={styles.topRow}>
          <Logo height={30} />
          <OutboxStatus />
        </View>
      </View>
      <Page onRefresh={reload} isLoading={isLoading}>
        <View>
          <T size={22} weight="semibold" accessibilityRole="header">
            {t("hello", { name: shop.userName.split(" ")[0]! })}
          </T>
          <T tone="soft" oneLine>
            {[shop.business.name, shop.branches.length > 1 && shop.branch.name].filter(Boolean).join(", ")}
          </T>
        </View>

        {shop.isReadOnly && <Notice>{tPhone("readOnly")}</Notice>}
        {shop.can("billing.manage") && shop.appEndsAt && daysUntil(shop.appEndsAt) <= warnDays && (
          <Notice>{tPhone("appEnding", { date: writeDate(new Date(shop.appEndsAt), locale) })}</Notice>
        )}
        {newOrders > 0 && (
          <Pressable accessibilityRole="button" onPress={() => router.push("/orders")} style={styles.orders}>
            <StorefrontIcon size={24} color={colors.ink} />
            <T weight="semibold">{tNav("newOrders", { count: newOrders })}</T>
          </Pressable>
        )}

        {shop.can("sales.create") && <Button look="main" big icon={StorefrontIcon} label={t("sale")} onPress={() => router.push("/sell")} style={styles.sell} />}
        <View style={styles.actions}>
          {shop.can("purchases.manage") && <Action icon={ShoppingCartSimpleIcon} label={t("purchase")} link="/app/purchases/new" />}
          {shop.can("parties.view") && <Action icon={NotebookIcon} label={t("khata")} link="/app/khata" />}
          {shop.can("expenses.manage") && <Action icon={MoneyIcon} label={t("expense")} link="/app/money" />}
        </View>

        <LoadState data={home} error={error} reload={reload} />
        {home && (
          <>
            {isNewShop && <FirstSteps has={home.has} />}
            <Figures>
              <Figure label={t("todaySales")} paisa={home.today.sales} note={t("bills", { count: home.today.bills })} />
              {home.today.profit !== null && <Figure label={t("todayProfit")} paisa={home.today.profit} tone={home.today.profit < 0 ? "owed" : "ink"} />}
              {home.cashInHand !== null && <Figure label={t("cashInHand")} paisa={home.cashInHand} />}
              {home.toReceive !== null && <Figure label={t("toReceive")} paisa={home.toReceive} />}
            </Figures>
            {shop.can("reports.view") && home.week.some((day) => day.sales > 0) && (
              <Panel>
                <SalesBars days={home.week} />
              </Panel>
            )}
            {shop.can("items.view") && home.lowStock.length > 0 && (
              <Panel title={t("runningLow")}>
                {home.lowStock.map((item, index) => (
                  <Row
                    key={item.id}
                    title={item.name}
                    isFirst={index === 0}
                    end={<T tone={item.stock <= 0 ? "owed" : "ink"}>{quantityText(item.stock, item.unit)}</T>}
                    onPress={() => router.push({ pathname: "/items/[id]", params: { id: item.id } })}
                  />
                ))}
                {home.lowStockCount > home.lowStock.length && (
                  <Row title={t("seeAll", { count: home.lowStockCount })} opens onPress={() => router.push({ pathname: "/items", params: { show: "low" } })} />
                )}
              </Panel>
            )}
          </>
        )}
      </Page>
    </>
  );
}

function Action({ icon: Icon, label, link }: { icon: Icon; label: string; link: string }) {
  return (
    <Pressable accessibilityRole="button" onPress={() => openLink(link)} style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
      <Icon size={26} color={colors.ink} />
      <T size={14} weight="semibold" center>
        {label}
      </T>
    </Pressable>
  );
}

const steps = [
  { key: "items", link: "/app/items/new" },
  { key: "sales", link: "/app/sell" },
  { key: "customers", link: "/app/khata" },
  { key: "suppliers", link: "/app/khata" },
  { key: "purchases", link: "/app/purchases/new" },
] as const;

/** Shows a new shop what to do, and goes away when it is all done. */
function FirstSteps({ has }: { has: HomeNumbers["has"] }) {
  const t = useTranslations("Dashboard");
  return (
    <Panel title={t("stepsTitle")}>
      {steps.map(({ key, link }, index) => (
        <Row
          key={key}
          title={t(`step_${key}`)}
          tone={has[key] ? "soft" : "ink"}
          isFirst={index === 0}
          end={has[key] ? <CheckCircleIcon size={22} weight="fill" color={colors.paid} /> : <CircleIcon size={22} color={colors.soft} />}
          onPress={() => openLink(link)}
        />
      ))}
    </Panel>
  );
}

const styles = StyleSheet.create({
  top: { backgroundColor: colors.surface, borderBottomWidth: 1, borderColor: colors.line },
  topRow: { minHeight: 58, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, gap: 12 },
  orders: { ...creamBox, flexDirection: "row", alignItems: "center", gap: 10, borderRadius: radius.normal, paddingHorizontal: 16, minHeight: 54 },
  sell: { minHeight: 74, borderRadius: radius.large },
  actions: { flexDirection: "row", gap: 10 },
  action: { flex: 1, minHeight: 88, alignItems: "center", justifyContent: "center", gap: 5, padding: 6, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.large },
  pressed: { opacity: 0.6 },
});
