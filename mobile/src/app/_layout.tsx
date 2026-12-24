import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { IntlProvider } from "use-intl";
import { timeZone } from "@/shared/dates";
import { useAppInfo } from "~/lib/app-info";
import { directionIsRight, locale, messages, turnScreen } from "~/lib/language";
import { SessionProvider, useSession } from "~/lib/session";
import { Broken } from "~/screens/broken";
import { OldApp } from "~/screens/old-app";
import { colors } from "~/theme";
import { ToastProvider } from "~/ui/toast";

/** Every screen in the app gets this when it cannot be shown. */
export const unstable_settings = { screenErrorBoundary: Broken };

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // The very first start in Urdu: the screen has to turn around once.
  useEffect(() => {
    if (!directionIsRight) void turnScreen();
  }, []);
  if (!directionIsRight) return null;

  return (
    <SafeAreaProvider>
      <IntlProvider locale={locale} messages={messages} timeZone={timeZone}>
        <StatusBar style="dark" />
        <ToastProvider>
          <SessionProvider>
            <Screens />
          </SessionProvider>
        </ToastProvider>
      </IntlProvider>
    </SafeAreaProvider>
  );
}

function Screens() {
  const { state } = useSession();
  const { isTooOld, helpWhatsapp } = useAppInfo();
  const isStarting = state.is === "starting";

  useEffect(() => {
    if (!isStarting) void SplashScreen.hideAsync();
  }, [isStarting]);
  if (isStarting) return null;
  if (isTooOld) return <OldApp helpWhatsapp={helpWhatsapp} />;

  // Exactly one of the first three is open at a time, and the others lead to it.
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas } }}>
      <Stack.Protected guard={state.is === "in"} redirectTo="login">
        <Stack.Screen name="(shop)" />
      </Stack.Protected>
      <Stack.Protected guard={state.is === "out"} redirectTo="blocked">
        <Stack.Screen name="login" />
      </Stack.Protected>
      <Stack.Protected guard={state.is === "blocked" || state.is === "unreachable"} redirectTo="(shop)">
        <Stack.Screen name="blocked" />
      </Stack.Protected>
      {/* Also before signing in: a new shop, a forgotten password. */}
      <Stack.Screen name="page" />
    </Stack>
  );
}
