import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Switch, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from "react-native";
import { useTranslations } from "use-intl";
import type { Option } from "@/components/ui/field";
import { dayOf, startOf } from "@/shared/dates";
import { colors, creamBox, radius } from "~/theme";
import { IconButton } from "./button";
import { CalendarBlankIcon, CaretDownIcon, CheckIcon, EyeIcon, EyeSlashIcon, XIcon } from "./icons";
import { Row } from "./layout";
import { Sheet } from "./sheet";
import { T, boxAlign, fontOf } from "./text";
import { when } from "./when";

type FrameProps = { label: string; hint?: string; error?: string; optionalText?: string; style?: StyleProp<ViewStyle> };

/** The label above a box, and the hint or problem below it. */
function Frame({ label, hint, error, optionalText, style, children }: FrameProps & { children: React.ReactNode }) {
  return (
    <View style={[styles.frame, style]}>
      <T weight="medium">
        {label}
        {optionalText && <T size={14} tone="soft">{`  (${optionalText})`}</T>}
      </T>
      {children}
      {error ? (
        <T size={14} tone="owed" accessibilityRole="alert">
          {error}
        </T>
      ) : (
        hint && (
          <T size={14} tone="soft">
            {hint}
          </T>
        )
      )}
    </View>
  );
}

type FieldProps = Omit<FrameProps, "style"> & TextInputProps & { isLtr?: boolean; end?: React.ReactNode; frameStyle?: StyleProp<ViewStyle> };

export function Field({ label, hint, error, optionalText, isLtr = false, end, frameStyle, style, editable = true, ...props }: FieldProps) {
  const [isFocused, setFocused] = useState(false);
  return (
    <Frame label={label} hint={hint} error={error} optionalText={optionalText} style={frameStyle}>
      <View style={[styles.box, isFocused && styles.focused, Boolean(error) && styles.wrong, !editable && styles.off]}>
        <TextInput
          accessibilityLabel={label}
          editable={editable}
          placeholderTextColor={colors.soft}
          maxFontSizeMultiplier={1.25}
          {...props}
          onFocus={(event) => {
            setFocused(true);
            props.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            props.onBlur?.(event);
          }}
          style={[styles.input, boxAlign(isLtr), props.multiline && styles.multiline, style]}
        />
        {end}
      </View>
    </Frame>
  );
}

/** Money, quantities and other numbers. */
export const NumberField = (props: FieldProps) => <Field isLtr keyboardType="decimal-pad" selectTextOnFocus {...props} />;

export function PasswordField(props: FieldProps) {
  const [isShown, setShown] = useState(false);
  return (
    <Field
      isLtr
      autoCapitalize="none"
      autoCorrect={false}
      {...props}
      secureTextEntry={!isShown}
      end={<IconButton label={props.label} icon={isShown ? EyeSlashIcon : EyeIcon} tone="soft" onPress={() => setShown(!isShown)} />}
    />
  );
}

type SelectFieldProps = FrameProps & { value: string; options: Option[]; onChange: (value: string) => void; emptyLabel?: string; disabled?: boolean };

/** Opens a list to pick one thing from. */
export function SelectField({ value, options, onChange, emptyLabel, disabled, ...frame }: SelectFieldProps) {
  const t = useTranslations("Common");
  const [open, setOpen] = useState(false);
  const picked = options.find((option) => option.value === value);
  const all = emptyLabel === undefined ? options : [{ value: "", label: emptyLabel }, ...options];
  return (
    <Frame {...frame}>
      <Pressable accessibilityRole="button" accessibilityLabel={frame.label} disabled={disabled} onPress={() => setOpen(true)} style={[styles.box, styles.opener, Boolean(frame.error) && styles.wrong, disabled && styles.off]}>
        <T tone={picked ? "ink" : "soft"} oneLine style={styles.fill}>
          {picked?.label ?? emptyLabel ?? t("choose")}
        </T>
        <CaretDownIcon size={18} color={colors.soft} />
      </Pressable>
      <Sheet open={open} onClose={() => setOpen(false)} title={frame.label}>
        <View>
          {all.map((option, index) => (
            <Row
              key={option.value}
              title={option.label}
              isFirst={index === 0}
              end={option.value === value && <CheckIcon size={20} color={colors.paid} weight="bold" />}
              onPress={() => {
                onChange(option.value);
                setOpen(false);
              }}
            />
          ))}
        </View>
      </Sheet>
    </Frame>
  );
}

/** A box that takes any word, with the words used before below it. */
export function SuggestField({ suggestions, value, onChangeText, ...props }: FieldProps & { suggestions: string[]; value: string; onChangeText: (text: string) => void }) {
  const typed = value.trim().toLowerCase();
  const shown = suggestions.filter((word) => word.toLowerCase() !== typed && word.toLowerCase().includes(typed)).slice(0, 6);
  return (
    <View style={styles.frame}>
      <Field value={value} onChangeText={onChangeText} {...props} />
      {shown.length > 0 && <Chips options={shown.map((word) => ({ value: word, label: word }))} value="" onChange={onChangeText} />}
    </View>
  );
}

type ChipsProps = { options: Option[]; value: string; onChange: (value: string) => void; /** Slides sideways instead of taking more lines. */ isOneLine?: boolean };

/** A few choices in a row. The picked one is light yellow. */
export function Chips({ options, value, onChange, isOneLine }: ChipsProps) {
  const chips = options.map((option) => (
    <Pressable
      key={option.value}
      accessibilityRole="button"
      accessibilityState={{ selected: option.value === value }}
      onPress={() => onChange(option.value)}
      style={[styles.chip, option.value === value && styles.chipPicked]}
    >
      <T size={14} weight={option.value === value ? "semibold" : "medium"}>
        {option.label}
      </T>
    </Pressable>
  ));
  return isOneLine ? (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipLine} keyboardShouldPersistTaps="handled">
      {chips}
    </ScrollView>
  ) : (
    <View style={styles.chips}>{chips}</View>
  );
}

type DateFieldProps = FrameProps & { value: string; onChange: (day: string) => void; earliest?: string; latest?: string; canClear?: boolean };

/** A Pakistan day, such as 2026-12-19. */
export function DateField({ value, onChange, earliest, latest, canClear, ...frame }: DateFieldProps) {
  const t = useTranslations("Common");
  const pick = () =>
    DateTimePickerAndroid.open({
      value: value ? startOf(value) : new Date(),
      timeZoneName: "Asia/Karachi",
      minimumDate: earliest ? startOf(earliest) : undefined,
      maximumDate: latest ? startOf(latest) : undefined,
      onValueChange: (_event, picked) => onChange(dayOf(picked)),
    });
  return (
    <Frame {...frame}>
      <View style={[styles.box, Boolean(frame.error) && styles.wrong]}>
        <Pressable accessibilityRole="button" accessibilityLabel={frame.label} onPress={pick} style={[styles.opener, styles.fill]}>
          <T tone={value ? "ink" : "soft"} style={styles.fill}>
            {value ? when(startOf(value)) : t("choose")}
          </T>
          <CalendarBlankIcon size={20} color={colors.soft} />
        </Pressable>
        {canClear && value !== "" && <IconButton label={t("remove")} icon={XIcon} size={18} tone="soft" onPress={() => onChange("")} />}
      </View>
    </Frame>
  );
}

export function ToggleField({ label, hint, value, onChange, disabled }: { label: string; hint?: string; value: boolean; onChange: (value: boolean) => void; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="switch" accessibilityState={{ checked: value }} disabled={disabled} onPress={() => onChange(!value)} style={styles.toggle}>
      <View style={styles.fill}>
        <T weight="medium">{label}</T>
        {hint && (
          <T size={14} tone="soft">
            {hint}
          </T>
        )}
      </View>
      <Switch value={value} onValueChange={onChange} disabled={disabled} trackColor={{ true: colors.ink, false: colors.lineStrong }} thumbColor={colors.white} importantForAccessibility="no" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, minWidth: 0 },
  frame: { gap: 5 },
  box: { minHeight: 50, flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: colors.lineStrong, borderRadius: radius.normal, backgroundColor: colors.surface },
  focused: { borderColor: colors.ink, borderWidth: 2, margin: -1 },
  wrong: { borderColor: colors.owed },
  off: { backgroundColor: colors.canvas },
  input: { flex: 1, minWidth: 0, minHeight: 48, paddingHorizontal: 14, paddingVertical: 8, fontFamily: fontOf(), fontSize: 17, color: colors.ink },
  multiline: { minHeight: 90, textAlignVertical: "top" },
  opener: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, gap: 10 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chipLine: { gap: 8 },
  chip: { minHeight: 38, justifyContent: "center", borderRadius: 19, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, paddingHorizontal: 14 },
  chipPicked: creamBox,
  toggle: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 50 },
});
