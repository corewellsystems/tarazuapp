import { CameraView, useCameraPermissions, type BarcodeType } from "expo-camera";
import { useRef, useState } from "react";
import { Linking, StyleSheet, Vibration, View } from "react-native";
import { useTranslations } from "use-intl";
import { colors, radius } from "~/theme";
import { Button, IconButton } from "./button";
import { FlashlightIcon } from "./icons";
import { T } from "./text";

const codes: BarcodeType[] = ["ean13", "ean8", "upc_a", "upc_e", "code128", "code39", "itf14", "qr"];
/** The camera sees the same code many times a second. */
const sameCodeAfter = 1_500;

/** The camera, reading barcodes one after another. */
export function Scan({ onCode, note }: { onCode: (code: string) => void; note?: string }) {
  const t = useTranslations("Phone");
  const tSale = useTranslations("Sale");
  const [permission, ask] = useCameraPermissions();
  const [hasLight, setLight] = useState(false);
  const last = useRef({ code: "", at: 0 });

  if (!permission) return <View style={styles.box} />;
  if (!permission.granted) {
    return (
      <View style={[styles.box, styles.ask]}>
        <T center tone="white">
          {t("allowCameraText")}
        </T>
        <Button look="main" label={permission.canAskAgain ? t("allowCamera") : t("openSettings")} onPress={() => (permission.canAskAgain ? ask() : Linking.openSettings())} />
      </View>
    );
  }

  function seen(code: string) {
    const now = Date.now();
    if (code === last.current.code && now - last.current.at < sameCodeAfter) return void (last.current.at = now);
    last.current = { code, at: now };
    Vibration.vibrate(60);
    onCode(code);
  }

  return (
    <View style={styles.box}>
      <CameraView style={StyleSheet.absoluteFill} facing="back" enableTorch={hasLight} barcodeScannerSettings={{ barcodeTypes: codes }} onBarcodeScanned={({ data }) => seen(data)} />
      <View pointerEvents="none" style={styles.line} />
      <View style={styles.note}>
        <T tone="white" weight="medium" style={styles.noteText}>
          {note ?? tSale("scanHint")}
        </T>
        <IconButton label={t("light")} icon={FlashlightIcon} tone="white" onPress={() => setLight(!hasLight)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { height: 230, borderRadius: radius.normal, overflow: "hidden", backgroundColor: colors.ink, justifyContent: "flex-end" },
  ask: { justifyContent: "center", alignItems: "center", padding: 20, gap: 14 },
  line: { position: "absolute", start: 28, end: 28, top: "48%", height: 2, backgroundColor: colors.cream },
  note: { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(22, 27, 26, 0.7)", paddingStart: 14, paddingEnd: 4 },
  noteText: { flex: 1 },
});
