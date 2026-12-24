"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useToast } from "@/components/ui/toast";
import { callApi } from "@/lib/api";

const NewOrdersContext = createContext(0);
const checkEvery = 45_000;

type NewOrdersProviderProps = {
  /** Null when this person or plan has no online store. A new object each time the page is read. */
  loaded: { count: number } | null;
  children: React.ReactNode;
};

/** Keeps the number of new online orders right, and says when one comes in. */
export function NewOrdersProvider({ loaded, children }: NewOrdersProviderProps) {
  const t = useTranslations("Nav");
  const toast = useToast();
  const router = useRouter();
  const isOnOrders = usePathname() === "/app/store";
  const [seen, setSeen] = useState(loaded);
  const [count, setCount] = useState(loaded?.count ?? 0);
  if (loaded !== seen) {
    setSeen(loaded);
    setCount(loaded?.count ?? 0);
  }
  const isOn = loaded !== null;
  const latest = useRef(count);
  useEffect(() => {
    latest.current = count;
  }, [count]);

  useEffect(() => {
    if (!isOn) return;
    async function check() {
      if (document.visibilityState !== "visible") return;
      const { data } = await callApi<{ count: number }>("GET", "/api/v1/store/orders/new");
      if (!data || data.count === latest.current) return;
      if (data.count > latest.current) toast(t("orderCame"));
      setCount(data.count);
      if (isOnOrders) router.refresh();
    }
    const timer = setInterval(check, checkEvery);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [isOn, isOnOrders, router, t, toast]);

  return <NewOrdersContext value={count}>{children}</NewOrdersContext>;
}

/** The small number beside "Online store". Nothing when there are no new orders. */
export function NewOrdersBadge({ className = "" }: { className?: string }) {
  const t = useTranslations("Nav");
  const count = useContext(NewOrdersContext);
  if (count === 0) return null;
  return (
    <span className={`grid h-6 min-w-6 place-items-center rounded-full cream-box px-1.5 text-sm font-bold text-ink tabular-nums ${className}`}>
      <span aria-hidden>{count > 99 ? "99+" : count}</span>
      <span className="sr-only">{t("newOrders", { count })}</span>
    </span>
  );
}
