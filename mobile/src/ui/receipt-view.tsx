import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";
import type { ReceiptData } from "@/components/receipt/receipt-data";
import { appFiles, receiptToShow } from "~/lib/receipt-page";
import { useShop } from "~/lib/session";
import { colors, radius } from "~/theme";

const tellHeight = `document.fonts.ready.then(() => window.ReactNativeWebView.postMessage(String(document.documentElement.offsetHeight))); true;`;

/** The receipt on the screen, the same as it prints. It is as tall as its paper. */
export function ReceiptView({ receipt }: { receipt: ReceiptData }) {
  const { business } = useShop();
  const [height, setHeight] = useState(420);
  const html = useMemo(() => receiptToShow(receipt, business), [receipt, business]);
  return (
    <View style={[styles.box, { height }]}>
      <WebView<object>
        source={{ html, baseUrl: appFiles }}
        originWhitelist={["*"]}
        injectedJavaScript={tellHeight}
        onMessage={(event) => setHeight(Number(event.nativeEvent.data))}
        onShouldStartLoadWithRequest={(request) => request.url.startsWith(appFiles) || request.url === "about:blank"}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
        style={styles.page}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.large, overflow: "hidden" },
  page: { flex: 1, backgroundColor: colors.surface },
});
