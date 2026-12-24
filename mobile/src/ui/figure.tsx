import { StyleSheet, View } from "react-native";
import { colors, radius } from "~/theme";
import { Money, T } from "./text";

type FigureProps = { label: string; paisa?: number; text?: string; note?: string; tone?: "ink" | "paid" | "owed" };

/** One number with its name. Put several in <Figures>. */
export function Figure({ label, paisa, text, note, tone = "ink" }: FigureProps) {
  return (
    <View style={styles.box}>
      <T size={14} tone="soft">
        {label}
      </T>
      {paisa === undefined ? (
        <T size={21} weight="bold" tone={tone}>
          {text}
        </T>
      ) : (
        <Money paisa={paisa} size={21} weight="bold" tone={tone} adjustsFontSizeToFit oneLine />
      )}
      {note && (
        <T size={13} tone="soft">
          {note}
        </T>
      )}
    </View>
  );
}

export const Figures = ({ children }: { children: React.ReactNode }) => <View style={styles.all}>{children}</View>;

const styles = StyleSheet.create({
  all: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  box: { flexGrow: 1, flexBasis: "46%", backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.large, padding: 14 },
});
