import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, radius } from "~/theme";
import { T } from "./text";

const ToastContext = createContext<(text: string) => void>(() => {});
const showFor = 3_000;

/** One short line that says something worked, and goes away by itself. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<{ text: string } | null>(null);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), showFor);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext value={useCallback((text: string) => setToast({ text }), [])}>
      {children}
      {toast && (
        <View pointerEvents="none" accessibilityLiveRegion="polite" style={[styles.box, { bottom: insets.bottom + 90 }]}>
          <T weight="medium" tone="white" center>
            {toast.text}
          </T>
        </View>
      )}
    </ToastContext>
  );
}

export const useToast = () => useContext(ToastContext);

const styles = StyleSheet.create({
  box: { position: "absolute", alignSelf: "center", maxWidth: "88%", backgroundColor: colors.ink, borderRadius: radius.normal, paddingHorizontal: 18, paddingVertical: 11 },
});
