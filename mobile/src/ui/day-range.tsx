import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";
import { dayRanges } from "@/logic/day-ranges";
import { today } from "@/shared/dates";
import { Chips, DateField } from "./field";

export type Days = { from: string; to: string };

const other = "other";

/** Ready-made days, or any two dates. */
export function DayRange({ value, onChange }: { value: Days; onChange: (days: Days) => void }) {
  const t = useTranslations("Common");
  const tPhone = useTranslations("Phone");
  const [isOther, setOther] = useState(false);
  const ranges = dayRanges();
  const picked = isOther ? undefined : ranges.find((range) => range.from === value.from && range.to === value.to);

  function pick(key: string) {
    const range = ranges.find((one) => one.key === key);
    setOther(!range);
    if (range) onChange({ from: range.from, to: range.to });
  }

  return (
    <>
      <Chips isOneLine value={picked?.key ?? other} onChange={pick} options={[...ranges.map((range) => ({ value: range.key, label: t(range.key) })), { value: other, label: tPhone("otherDays") }]} />
      {!picked && (
        <View style={styles.row}>
          <DateField style={styles.half} label={t("from")} value={value.from} latest={value.to} onChange={(from) => onChange({ ...value, from })} />
          <DateField style={styles.half} label={t("to")} value={value.to} earliest={value.from} latest={today()} onChange={(to) => onChange({ ...value, to })} />
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: "row", gap: 10 }, half: { flex: 1 } });
