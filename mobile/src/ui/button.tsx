import { Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import { colors, creamBox, radius } from "~/theme";
import type { Icon } from "./icons";
import { T } from "./text";

type Look = "main" | "second" | "quiet" | "danger" | "dark";

type ButtonProps = Omit<PressableProps, "children" | "style"> & {
  label: string;
  look?: Look;
  icon?: Icon;
  /** Shown after the label, such as the total on "Cash". */
  children?: React.ReactNode;
  big?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Use one "main" button per screen. */
export function Button({ label, look = "second", icon: Icon, children, big, small, disabled, style, ...props }: ButtonProps) {
  const tone = look === "dark" ? "white" : look === "danger" ? "owed" : "ink";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      style={({ pressed }) => [styles.box, big && styles.big, small && styles.small, looks[look], disabled && styles.off, disabled && look === "quiet" && styles.offQuiet, pressed && styles.pressed, style]}
      {...props}
    >
      {Icon && <Icon size={big ? 24 : 20} color={disabled ? colors.soft : colors[tone]} />}
      <T size={big ? 19 : small ? 14 : 16} weight="semibold" tone={disabled ? "soft" : tone} center numberOfLines={2} style={styles.label}>
        {label}
      </T>
      {children}
    </Pressable>
  );
}

type IconButtonProps = Omit<PressableProps, "style"> & { label: string; icon: Icon; tone?: "ink" | "soft" | "owed" | "white"; size?: number; boxed?: boolean; badge?: number; style?: StyleProp<ViewStyle> };

export function IconButton({ label, icon: Icon, tone = "ink", size = 24, boxed, badge = 0, style, ...props }: IconButtonProps) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={4} style={({ pressed }) => [styles.icon, boxed && styles.boxed, pressed && styles.pressed, style]} {...props}>
      <Icon size={size} color={props.disabled ? colors.lineStrong : colors[tone]} />
      {badge > 0 && <CountBadge count={badge} style={styles.badge} />}
    </Pressable>
  );
}

export function CountBadge({ count, style }: { count: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.count, style]}>
      <T size={12} weight="bold">
        {count > 99 ? "99+" : count}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { minHeight: 50, paddingHorizontal: 18, borderRadius: radius.normal, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  big: { minHeight: 60 },
  small: { minHeight: 42, paddingHorizontal: 14 },
  label: { flexShrink: 1 },
  off: { backgroundColor: colors.line, borderColor: colors.line, experimental_backgroundImage: "none" },
  offQuiet: { backgroundColor: "transparent", borderColor: "transparent" },
  pressed: { opacity: 0.6 },
  icon: { width: 46, height: 46, borderRadius: radius.normal, alignItems: "center", justifyContent: "center" },
  boxed: { borderWidth: 1, borderColor: colors.lineStrong, backgroundColor: colors.surface },
  badge: { position: "absolute", top: 2, end: 0 },
  count: { ...creamBox, minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 5, alignItems: "center", justifyContent: "center" },
});

const looks = StyleSheet.create({
  main: creamBox,
  second: { borderWidth: 1, borderColor: colors.lineStrong, backgroundColor: colors.surface },
  quiet: {},
  danger: { borderWidth: 1, borderColor: colors.owed, backgroundColor: colors.surface },
  dark: { backgroundColor: colors.ink },
});
