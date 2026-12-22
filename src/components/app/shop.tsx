"use client";

import { createContext, useContext } from "react";
import type { Permission } from "@/shared/permissions";
import { planHas, type Feature } from "@/shared/plans";
import type { Shop } from "./shop-from";

const ShopContext = createContext<Shop | null>(null);

export function ShopProvider({ shop, children }: { shop: Shop; children: React.ReactNode }) {
  return <ShopContext value={shop}>{children}</ShopContext>;
}

/** The open shop, and what this person may do in it. */
export function useShop() {
  const shop = useContext(ShopContext);
  if (!shop) throw new Error("useShop only works inside the app");
  return {
    ...shop,
    can: (permission: Permission) => shop.permissions.includes(permission),
    has: (feature: Feature) => planHas(shop.plan, feature),
  };
}
