"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { SiteLanguage } from "@/lib/site";

export type ToolName = "calculator" | "bill" | "cash" | "profit" | "cloth" | "labels" | "poster" | "storeItems" | "reminders";

/** The free tools on the public pages. Each one is downloaded only on its own page. */
const tools: Record<ToolName, ComponentType<{ language: SiteLanguage }>> = {
  calculator: dynamic(() => import("./rate-weight")),
  bill: dynamic(() => import("./bill-maker")),
  cash: dynamic(() => import("./cash-counter")),
  profit: dynamic(() => import("./profit")),
  cloth: dynamic(() => import("./cloth")),
  labels: dynamic(() => import("./barcode-labels")),
  poster: dynamic(() => import("./poster")),
  storeItems: dynamic(() => import("./store-items")),
  reminders: dynamic(() => import("./reminders")),
};

export function Tool({ name, language }: { name: ToolName; language: SiteLanguage }) {
  const Chosen = tools[name];
  return <Chosen language={language} />;
}
