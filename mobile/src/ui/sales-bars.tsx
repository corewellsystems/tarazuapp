import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";
import { roundTop, weekday, type SalesDay } from "@/logic/sales-bars";
import { formatMoney } from "@/shared/money";
import { locale } from "~/lib/language";
import { colors, creamBox } from "~/theme";
import { Money, T, ltr } from "./text";
import { when } from "./when";

const height = 130;

/** Sales of the last days as thin columns. Touching a day shows its amount. Today is light yellow. */
export function SalesBars({ days }: { days: SalesDay[] }) {
  const t = useTranslations("Dashboard");
  const [picked, setPicked] = useState<number | null>(null);
  const top = roundTop(Math.max(...days.map((day) => day.sales), 0));
  const shown = days[picked ?? days.length - 1]!;
  return (
    <View style={styles.all}>
      <View style={styles.top}>
        <T weight="semibold">{t("last14")}</T>
        <View style={styles.shown}>
          <Money paisa={shown.sales} weight="semibold" />
          <T size={13} tone="soft">
            {when(shown.day)}
          </T>
        </View>
      </View>
      <View style={styles.chart}>
        {[1, 0.5].map((part) => (
          <View key={part} style={[styles.line, { bottom: height * part }]}>
            <T size={11} tone="soft" style={styles.lineText}>
              {ltr(formatMoney(top * part))}
            </T>
          </View>
        ))}
        <View style={styles.bars}>
          {days.map((day, index) => (
            <Pressable key={day.day} accessibilityRole="button" accessibilityLabel={`${when(day.day)}: ${formatMoney(day.sales)}`} onPress={() => setPicked(index)} style={styles.day}>
              <View
                style={[
                  styles.bar,
                  index === days.length - 1 && styles.today,
                  picked !== null && picked !== index && styles.faded,
                  { height: Math.max((day.sales / top) * height, day.sales > 0 ? 2 : 0) },
                ]}
              />
            </Pressable>
          ))}
        </View>
      </View>
      <View style={styles.names}>
        {days.map((day, index) => (
          <View key={day.day} style={styles.name}>
            {/* Every second name, counted from today, so they do not touch. */}
            {(days.length - 1 - index) % 2 === 0 && (
              <T size={11} tone="soft" oneLine style={styles.nameText}>
                {weekday(day.day, locale)}
              </T>
            )}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  all: { padding: 16 },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12 },
  shown: { alignItems: "flex-end" },
  chart: { height, marginTop: 24 },
  line: { position: "absolute", start: 0, end: 0, borderTopWidth: 1, borderColor: colors.line },
  lineText: { position: "absolute", bottom: 1 },
  bars: { flex: 1, flexDirection: "row", borderBottomWidth: 1, borderColor: colors.soft },
  day: { flex: 1, alignItems: "center", justifyContent: "flex-end" },
  bar: { width: "58%", maxWidth: 24, borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: colors.inkSoft },
  today: { ...creamBox, borderColor: colors.ink, borderBottomWidth: 0 },
  faded: { opacity: 0.4 },
  names: { flexDirection: "row", marginTop: 4 },
  name: { flex: 1, alignItems: "center" },
  nameText: { width: 44, textAlign: "center" },
});
