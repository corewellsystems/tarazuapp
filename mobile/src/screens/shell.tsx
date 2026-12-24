import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { changeLanguage, isUrdu } from "~/lib/language";
import { colors } from "~/theme";
import { Button } from "~/ui/button";
import { Logo, PoweredBy } from "~/ui/logo";
import { T } from "~/ui/text";

/** The frame of every screen before the shop opens. */
export function Shell({ title, children }: { title: string; children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={styles.all} contentContainerStyle={[styles.content, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 8 }]} keyboardShouldPersistTaps="handled">
      <View style={styles.top}>
        <Logo />
        <Button small look="quiet" label={isUrdu ? "English" : "اردو"} onPress={() => changeLanguage(isUrdu ? "en" : "ur")} />
      </View>
      <View style={styles.middle}>
        <T size={24} weight="semibold" accessibilityRole="header">
          {title}
        </T>
        {children}
      </View>
      <PoweredBy />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  all: { backgroundColor: colors.surface },
  content: { flexGrow: 1, paddingHorizontal: 22 },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 56 },
  middle: { flexGrow: 1, justifyContent: "center", gap: 18, paddingVertical: 28 },
});
