import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import { NewOrdersProvider } from "~/lib/new-orders";
import { startBackgroundWork, stopBackgroundWork, whenNoticeTouched } from "~/lib/notices";
import { OutboxProvider } from "~/lib/outbox";
import { useShop } from "~/lib/session";
import { LockGate } from "~/screens/lock-gate";
import { colors } from "~/theme";

export const unstable_settings = { anchor: "(tabs)" };

/** Everything that needs an open shop. */
export default function ShopLayout() {
  const router = useRouter();
  const { branch } = useShop();

  useEffect(() => {
    void startBackgroundWork();
    return () => void stopBackgroundWork();
  }, []);
  useEffect(() => whenNoticeTouched(() => router.push("/orders")), [router]);

  return (
    <LockGate>
      <OutboxProvider>
        <NewOrdersProvider>
          {/* Another branch is another stock and another drawer, so its screens start fresh. */}
          <Stack key={branch.id} screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas } }} />
        </NewOrdersProvider>
      </OutboxProvider>
    </LockGate>
  );
}
