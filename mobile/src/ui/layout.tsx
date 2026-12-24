import { useRouter } from "expo-router";
import { Pressable, RefreshControl, ScrollView, StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslations } from "use-intl";
import type { ApiError } from "@/lib/api";
import { useErrorText } from "@/logic/use-error-text";
import { isUrdu } from "~/lib/language";
import { colors, creamBox, radius } from "~/theme";
import { Button, IconButton } from "./button";
import { ArrowLeftIcon, ArrowRightIcon, CaretRightIcon, type Icon } from "./icons";
import { T } from "./text";

/** The bar at the top: a way back, the name of the screen, and at most two buttons. */
export function TopBar({ title, actions, hasBack = true, onBack }: { title: string; actions?: React.ReactNode; hasBack?: boolean; onBack?: () => void }) {
  const t = useTranslations("Common");
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.top, { paddingTop: insets.top }]}>
      <View style={styles.topRow}>
        {hasBack && <IconButton label={t("back")} icon={isUrdu ? ArrowRightIcon : ArrowLeftIcon} onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace("/")))} />}
        <T size={20} weight="semibold" oneLine accessibilityRole="header" style={[styles.title, !hasBack && styles.titleAlone]}>
          {title}
        </T>
        {actions}
      </View>
    </View>
  );
}

type PageProps = {
  children: React.ReactNode;
  /** Pull down to read again. */
  onRefresh?: () => void;
  isLoading?: boolean;
  /** Stays at the bottom, for the main button. */
  footer?: React.ReactNode;
};

/** The part of a screen that scrolls. */
export function Page({ children, onRefresh, isLoading = false, footer }: PageProps) {
  const insets = useSafeAreaInsets();
  return (
    <>
      <ScrollView
        style={styles.fill}
        contentContainerStyle={[styles.page, { paddingBottom: footer ? 20 : insets.bottom + 28 }]}
        keyboardShouldPersistTaps="handled"
        refreshControl={onRefresh && <RefreshControl refreshing={isLoading} onRefresh={onRefresh} colors={[colors.ink]} />}
      >
        {children}
      </ScrollView>
      {footer && <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>{footer}</View>}
    </>
  );
}

/** A white box, with an optional heading. */
export function Panel({ title, action, children, style, ...props }: ViewProps & { title?: string; action?: React.ReactNode }) {
  return (
    <View style={[styles.panel, style]} {...props}>
      {title && (
        <View style={styles.panelTop}>
          <T size={17} weight="semibold" style={styles.fill}>
            {title}
          </T>
          {action}
        </View>
      )}
      {children}
    </View>
  );
}

type RowProps = {
  title: string;
  text?: React.ReactNode;
  icon?: Icon;
  /** Instead of an icon, such as a picture. */
  start?: React.ReactNode;
  end?: React.ReactNode;
  onPress?: () => void;
  /** An arrow that says it opens another screen. */
  opens?: boolean;
  isFirst?: boolean;
  tone?: "ink" | "soft" | "owed";
};

/** One line of a list. */
export function Row({ title, text, icon: Icon, start, end, onPress, opens, isFirst, tone = "ink" }: RowProps) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? "button" : undefined} style={({ pressed }) => [styles.row, !isFirst && styles.rowLine, pressed && styles.pressed]}>
      {Icon && <Icon size={24} color={colors[tone]} />}
      {start}
      <View style={styles.fill}>
        <T weight="medium" tone={tone}>
          {title}
        </T>
        {typeof text === "string" ? (
          <T size={14} tone="soft">
            {text}
          </T>
        ) : (
          text
        )}
      </View>
      {end}
      {opens && <CaretRightIcon size={18} color={colors.soft} style={isUrdu && styles.turned} />}
    </Pressable>
  );
}

export function Badge({ children, tone = "plain" }: { children: string; tone?: "good" | "bad" | "warn" | "plain" }) {
  return (
    <View style={[styles.badge, badges[tone]]}>
      <T size={13} weight="semibold" tone={tone === "good" ? "paid" : tone === "bad" ? "owed" : "ink"}>
        {children}
      </T>
    </View>
  );
}

export function Notice({ children, tone = "warn", style }: { children: React.ReactNode; tone?: "good" | "bad" | "warn"; style?: StyleProp<ViewStyle> }) {
  return (
    <View accessibilityRole={tone === "bad" ? "alert" : undefined} style={[styles.notice, badges[tone], style]}>
      <T tone={tone === "good" ? "paid" : tone === "bad" ? "owed" : "ink"}>{children}</T>
    </View>
  );
}

/** What went wrong, in the reader's words. Nothing when all is well. */
export function ErrorNote({ error, style }: { error: ApiError | null | undefined; style?: StyleProp<ViewStyle> }) {
  const errorText = useErrorText();
  return error ? (
    <Notice tone="bad" style={style}>
      {errorText(error)}
    </Notice>
  ) : null;
}

export function Empty({ text, button, onPress }: { text: string; button?: string; onPress?: () => void }) {
  return (
    <View style={styles.empty}>
      <T tone="soft" center>
        {text}
      </T>
      {button && <Button label={button} onPress={onPress} />}
    </View>
  );
}

type LoadStateProps = { data: unknown; error: ApiError | null; reload: () => void };

/** Above a screen's content: says when the numbers are old, and offers another try when there are none. */
export function LoadState({ data, error, reload }: LoadStateProps) {
  const t = useTranslations("Common");
  const tPhone = useTranslations("Phone");
  if (!error) return data ? null : <Empty text="…" />;
  if (data) return <Notice>{tPhone("offlineNumbers")}</Notice>;
  return (
    <View style={styles.empty}>
      <ErrorNote error={error} />
      <Button label={t("tryAgain")} onPress={reload} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, minWidth: 0 },
  top: { backgroundColor: colors.surface, borderBottomWidth: 1, borderColor: colors.line },
  topRow: { minHeight: 58, flexDirection: "row", alignItems: "center", paddingHorizontal: 6 },
  title: { flex: 1, paddingHorizontal: 6 },
  titleAlone: { paddingHorizontal: 12 },
  page: { padding: 16, gap: 14, flexGrow: 1 },
  footer: { paddingHorizontal: 16, paddingTop: 12, backgroundColor: colors.surface, borderTopWidth: 1, borderColor: colors.line, gap: 10 },
  panel: { backgroundColor: colors.surface, borderRadius: radius.large, borderWidth: 1, borderColor: colors.line, overflow: "hidden" },
  panelTop: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 10, gap: 12, borderBottomWidth: 1, borderColor: colors.line },
  row: { minHeight: 58, flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 9, gap: 14 },
  rowLine: { borderTopWidth: 1, borderColor: colors.line },
  pressed: { opacity: 0.6 },
  turned: { transform: [{ scaleX: -1 }] },
  badge: { borderRadius: radius.small, paddingHorizontal: 9, paddingVertical: 2, alignSelf: "flex-start" },
  notice: { borderRadius: radius.normal, paddingHorizontal: 14, paddingVertical: 10 },
  empty: { alignItems: "center", gap: 16, paddingVertical: 36, paddingHorizontal: 20 },
});

const badges = StyleSheet.create({
  good: { backgroundColor: colors.paidTint },
  bad: { backgroundColor: colors.owedTint },
  warn: creamBox,
  plain: { backgroundColor: colors.canvas },
});
