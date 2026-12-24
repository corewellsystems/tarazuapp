import { Children } from "react";
import { StyleSheet, Text, type TextProps } from "react-native";
import { formatMoney } from "@/shared/money";
import { colors } from "~/theme";
import { isUrdu } from "~/lib/language";

type Weight = "normal" | "medium" | "semibold" | "bold";
type Tone = "ink" | "soft" | "paid" | "owed" | "white";

const latin: Record<Weight, string> = {
  normal: "IBMPlexSans_400Regular",
  medium: "IBMPlexSans_500Medium",
  semibold: "IBMPlexSans_600SemiBold",
  bold: "IBMPlexSans_700Bold",
};
const urdu: Record<Weight, string> = {
  normal: "NotoNastaliqUrdu_400Regular",
  medium: "NotoNastaliqUrdu_400Regular",
  semibold: "NotoNastaliqUrdu_700Bold",
  bold: "NotoNastaliqUrdu_700Bold",
};
export const fontOf = (weight: Weight = "normal") => latin[weight];

/** Urdu letters with the spaces and marks between them. */
const urduLetters = "\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF";
const urduRuns = new RegExp(`([${urduLetters}](?:[${urduLetters}\\s“”]*[${urduLetters}])?)`);
const hasUrdu = new RegExp(`[${urduLetters}]`);

/** Unseen, but makes an Urdu line run from the right even when it starts with an English name. */
const fromRight = "\u200F";

type TProps = TextProps & { size?: number; weight?: Weight; tone?: Tone; center?: boolean; end?: boolean; oneLine?: boolean };

/**
 * Every text in the app. The normal font has no Urdu letters, so each Urdu part
 * gets Nastaliq, as on the website. Nastaliq hangs lower and needs taller lines.
 */
export function T({ size = 16, weight = "normal", tone = "ink", center, end, oneLine, style, children, ...props }: TProps) {
  const parts = Children.toArray(children);
  const isTall = parts.some((part) => typeof part === "string" && hasUrdu.test(part));
  return (
    <Text
      maxFontSizeMultiplier={1.25}
      numberOfLines={oneLine ? 1 : undefined}
      {...props}
      style={[
        styles.text,
        { fontFamily: latin[weight], fontSize: size, lineHeight: Math.round(size * (isTall ? 2 : 1.4)), color: colors[tone] },
        center && styles.center,
        end && styles.end,
        style,
      ]}
    >
      {isTall && isUrdu && fromRight}
      {isTall ? parts.map((part, at) => (typeof part === "string" ? split(part, at, urdu[weight], size) : part)) : children}
    </Text>
  );
}

/** The Urdu parts in their own font, and the rest as it is. */
function split(text: string, at: number, font: string, size: number) {
  return text.split(urduRuns).map((run, index) =>
    index % 2 === 1 ? (
      <Text key={`${at}-${index}`} style={{ fontFamily: font, fontSize: size }}>
        {run}
      </Text>
    ) : (
      run
    ),
  );
}

/** Keeps numbers, codes and phone numbers in their order inside Urdu text. */
export const ltr = (text: string) => `\u2066${text}\u2069`;

/** An amount, always read from left to right. */
export function Money({ paisa, ...props }: Omit<TProps, "children"> & { paisa: number }) {
  return (
    <T {...props} style={[styles.numbers, props.style]}>
      {ltr(formatMoney(paisa))}
    </T>
  );
}

const styles = StyleSheet.create({
  // "left" is the start of the line: Android turns it around in Urdu.
  text: { textAlign: "left" },
  center: { textAlign: "center" },
  end: { textAlign: "right" },
  numbers: { fontVariant: ["tabular-nums"] },
});

/** For boxes that take text. An amount or phone number starts at the left in both languages. */
export const boxAlign = (isLtr: boolean) => ({ textAlign: isUrdu && !isLtr ? "right" : "left" }) as const;
