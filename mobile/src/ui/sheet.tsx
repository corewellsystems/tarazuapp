import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslations } from "use-intl";
import { colors, radius } from "~/theme";
import { IconButton } from "./button";
import { XIcon } from "./icons";
import { T } from "./text";

type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  /** Stays below the scrolling part, for the buttons. */
  footer?: React.ReactNode;
  /** The content scrolls by itself, such as a long list. The sheet then takes most of the screen. */
  isList?: boolean;
};

/** A question or a short form that comes up from the bottom of the screen. */
export function Sheet({ open, onClose, title, children, footer, isList }: SheetProps) {
  const t = useTranslations("Common");
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <KeyboardAvoidingView behavior="padding" style={styles.all}>
        <Pressable accessibilityLabel={t("close")} style={styles.behind} onPress={onClose} />
        <View style={[styles.sheet, isList && styles.tall, { marginTop: insets.top + 24 }]}>
          <View style={styles.top}>
            <T size={18} weight="semibold" accessibilityRole="header" style={styles.title}>
              {title}
            </T>
            <IconButton label={t("close")} icon={XIcon} onPress={onClose} />
          </View>
          {isList ? (
            <View style={styles.list}>{children}</View>
          ) : (
            <ScrollView style={styles.shrink} contentContainerStyle={[styles.body, !footer && { paddingBottom: insets.bottom + 20 }]} keyboardShouldPersistTaps="handled">
              {children}
            </ScrollView>
          )}
          {footer && <View style={[styles.footer, { paddingBottom: insets.bottom + 14 }]}>{footer}</View>}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  all: { flex: 1, justifyContent: "flex-end" },
  behind: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(22, 27, 26, 0.45)" },
  sheet: { flexShrink: 1, backgroundColor: colors.surface, borderTopLeftRadius: 22, borderTopRightRadius: 22, overflow: "hidden" },
  tall: { height: "85%" },
  top: { flexDirection: "row", alignItems: "center", paddingStart: 18, paddingEnd: 8, minHeight: 60, borderBottomWidth: 1, borderColor: colors.line },
  title: { flex: 1 },
  shrink: { flexShrink: 1 },
  body: { padding: 18, gap: 14 },
  list: { flex: 1 },
  footer: { paddingHorizontal: 18, paddingTop: 12, gap: 10, borderTopWidth: 1, borderColor: colors.line, borderRadius: radius.small },
});
