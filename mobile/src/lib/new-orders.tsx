import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AppState } from "react-native";
import { tellOrders } from "./notices";
import { callApi } from "./server";
import { useShop } from "./session";

const askEvery = 45_000;

type NewOrders = { count: number; refresh: () => Promise<void> };
const NewOrdersContext = createContext<NewOrders>({ count: 0, refresh: async () => {} });

/** How many online orders nobody has looked at yet. Asks again while the app is open. */
export function NewOrdersProvider({ children }: { children: React.ReactNode }) {
  const shop = useShop();
  const hasStore = shop.can("store.manage") && shop.has("store");
  const [count, setCount] = useState(0);

  const refresh = useCallback(async () => {
    const { data } = await callApi<{ count: number }>("GET", "/api/v1/store/orders/new");
    if (!data) return;
    setCount(data.count);
    await tellOrders(data.count);
  }, []);

  useEffect(() => {
    if (!hasStore) return;
    void refresh();
    const timer = setInterval(() => AppState.currentState === "active" && void refresh(), askEvery);
    const watch = AppState.addEventListener("change", (now) => now === "active" && void refresh());
    return () => {
      clearInterval(timer);
      watch.remove();
    };
  }, [hasStore, refresh]);

  return <NewOrdersContext value={useMemo(() => ({ count: hasStore ? count : 0, refresh }), [hasStore, count, refresh])}>{children}</NewOrdersContext>;
}

export const useNewOrders = () => useContext(NewOrdersContext);
