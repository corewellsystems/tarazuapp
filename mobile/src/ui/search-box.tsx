import { StyleSheet, TextInput, View } from "react-native";
import { useTranslations } from "use-intl";
import { colors, radius } from "~/theme";
import { IconButton } from "./button";
import { MagnifyingGlassIcon, XIcon } from "./icons";
import { boxAlign, fontOf } from "./text";

type SearchBoxProps = { label: string; value: string; onChangeText: (text: string) => void; onSubmit?: () => void };

export function SearchBox({ label, value, onChangeText, onSubmit }: SearchBoxProps) {
  const t = useTranslations("Common");
  return (
    <View style={styles.box}>
      <MagnifyingGlassIcon size={22} color={colors.soft} />
      <TextInput
        accessibilityLabel={label}
        placeholder={label}
        placeholderTextColor={colors.soft}
        maxFontSizeMultiplier={1.25}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        submitBehavior={onSubmit ? "submit" : "blurAndSubmit"}
        returnKeyType="search"
        autoCorrect={false}
        style={[styles.input, boxAlign(false)]}
      />
      {value !== "" && <IconButton label={t("remove")} icon={XIcon} size={18} tone="soft" onPress={() => onChangeText("")} />}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, minHeight: 54, flexDirection: "row", alignItems: "center", paddingStart: 14, borderWidth: 2, borderColor: colors.ink, borderRadius: radius.normal, backgroundColor: colors.surface },
  input: { flex: 1, minWidth: 0, minHeight: 50, paddingHorizontal: 10, fontFamily: fontOf(), fontSize: 16, color: colors.ink },
});
