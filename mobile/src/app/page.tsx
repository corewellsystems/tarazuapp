import { File, Paths } from "expo-file-system";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import { useCallback, useEffect, useRef, useState, type ComponentRef } from "react";
import { ActivityIndicator, BackHandler, KeyboardAvoidingView, Linking, StyleSheet, View, findNodeHandle } from "react-native";
import { WebView, type WebViewMessageEvent, type WebViewNavigation } from "react-native-webview";
import { useTranslations } from "use-intl";
import type { AppRequest } from "@/shared/mobile-app";
import { ownScreens } from "~/lib/open-link";
import { getAccess, server, userAgent } from "~/lib/server";
import { useSession } from "~/lib/session";
import { pageAccess, signInPages } from "~/lib/web-login";
import { colors } from "~/theme";
import { Button } from "~/ui/button";
import { Empty, TopBar } from "~/ui/layout";
import { useToast } from "~/ui/toast";
import TarazuPhone from "../../modules/tarazu-phone";

const isOurs = (url: string) => url === server || url.startsWith(`${server}/`);
const pathOf = (url: string) => url.slice(server.length).split(/[?#]/)[0]!;

/** A page of the website inside the app, already signed in. Everything outside our site opens in its own app. */
export default function WebScreen() {
  const { path } = useLocalSearchParams<{ path: string }>();
  const t = useTranslations("Common");
  const tPhone = useTranslations("Phone");
  const toast = useToast();
  const router = useRouter();
  const { state, enter, load } = useSession();
  const view = useRef<WebView<object>>(null);
  const frame = useRef<ComponentRef<typeof View>>(null);
  const [isOpen, setOpen] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const [hasFailed, setFailed] = useState(false);
  // The pages must be signed in before the first one is asked for.
  const [address] = useState(() => {
    signInPages();
    return server + path;
  });
  const before = useRef(state.is);

  const back = useCallback(() => {
    if (canGoBack) view.current?.goBack();
    else if (router.canGoBack()) router.back();
    else router.replace("/");
  }, [canGoBack, router]);

  useEffect(() => {
    const watch = BackHandler.addEventListener("hardwareBackPress", () => {
      back();
      return true;
    });
    return () => watch.remove();
  }, [back]);

  // Coming back from one of our own screens, the page looks for what is new, as a browser tab does.
  useFocusEffect(useCallback(() => view.current?.injectJavaScript(`window.dispatchEvent(new Event("focus")); true;`), []));

  // The shop, the login or the counter may have been changed on the page.
  useEffect(
    () => () => {
      const access = pageAccess();
      if (getAccess()) void (access ? enter(access) : load());
    },
    [enter, load],
  );

  // A new shop is ready, or a deleted one was opened again.
  useEffect(() => {
    if (before.current !== "in" && state.is === "in") router.replace("/");
    before.current = state.is;
  }, [state.is, router]);

  const ownScreen = (url: string) => (state.is === "in" && isOurs(url) && pathOf(url) !== path ? ownScreens[pathOf(url)] : undefined);

  function moved({ url, canGoBack: hasBefore }: WebViewNavigation) {
    setCanGoBack(hasBefore);
    if (!isOurs(url)) return;
    const now = pathOf(url);
    const isInShop = now === "/ready" || now === "/app" || now.startsWith("/app/");
    if (state.is !== "in" && isInShop) {
      const access = pageAccess();
      if (access) void enter(access);
    }
    // Signing out, or a login that ended, leads the pages here.
    if (now === "/login") router.back();
    // The page moved on to something this app has its own screen for.
    const own = ownScreen(url);
    if (own) router.dismissTo(own);
  }

  async function answer({ nativeEvent }: WebViewMessageEvent) {
    if (!isOurs(nativeEvent.url)) return;
    const request = JSON.parse(nativeEvent.data) as AppRequest;
    if (request.kind === "print") {
      const tag = findNodeHandle(frame.current);
      if (tag) await TarazuPhone.printWebView(tag, "Tarazu").catch(() => null);
      view.current?.injectJavaScript(`window.dispatchEvent(new Event("afterprint")); true;`);
    } else {
      const file = new File(Paths.cache, request.fileName.replace(/[/\\]/g, "-"));
      if (file.exists) file.delete();
      file.write(request.base64, { encoding: "base64" });
      await Sharing.shareAsync(file.uri);
    }
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.all}>
      <TopBar title={state.is === "in" ? state.context.business.name : t("name")} onBack={back} />
      <View ref={frame} collapsable={false} style={styles.frame}>
        <WebView<object>
          ref={view}
          source={{ uri: address }}
          applicationNameForUserAgent={userAgent}
          sharedCookiesEnabled
          setSupportMultipleWindows={false}
          // Every address is judged below. By itself this view drops links such as a phone call.
          originWhitelist={["*"]}
          renderError={() => (
            <View style={styles.over}>
              <Empty text={t("somethingWrong")} />
            </View>
          )}
          // The page can be read long before the last picture and script are in.
          onLoadProgress={({ nativeEvent }) => nativeEvent.progress > 0.6 && setOpen(true)}
          onError={() => setFailed(true)}
          onNavigationStateChange={moved}
          onMessage={answer}
          onShouldStartLoadWithRequest={({ url, isTopFrame }) => {
            // A link that opens a new tab in a browser. This page stays open below our own screen.
            const own = isOpen && ownScreen(url);
            if (own) {
              router.push(own);
              return false;
            }
            // A frame inside our page, such as the check that someone is not a robot.
            if (isOurs(url) || isTopFrame === false) return true;
            void Linking.openURL(url).catch(() => toast(tPhone("noApp")));
            return false;
          }}
        />
        {!isOpen && !hasFailed && <ActivityIndicator size="large" color={colors.ink} style={styles.over} />}
      </View>
      {hasFailed && (
        <Button
          look="main"
          label={t("tryAgain")}
          onPress={() => {
            setFailed(false);
            view.current?.reload();
          }}
          style={styles.again}
        />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  all: { flex: 1, backgroundColor: colors.canvas },
  frame: { flex: 1 },
  over: { ...StyleSheet.absoluteFill, backgroundColor: colors.canvas, alignItems: "center", justifyContent: "center" },
  again: { position: "absolute", bottom: 48, alignSelf: "center" },
});
