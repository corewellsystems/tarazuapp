"use client";

import { useSyncExternalStore } from "react";

/** The helper that opens the sale screen without internet. Only in the built app, not while developing. */
const isBuilt = process.env.NODE_ENV === "production";

async function tell(message: "keep-sale-page" | "forget-shop"): Promise<void> {
  if (!isBuilt || !("serviceWorker" in navigator)) return;
  const registration = await navigator.serviceWorker.ready;
  registration.active?.postMessage(message);
}

export async function startOfflineHelper(): Promise<void> {
  if (!("serviceWorker" in navigator)) return;
  if (isBuilt) await navigator.serviceWorker.register("/sw.js");
  // One left from trying the built app here would keep showing old code.
  else for (const old of await navigator.serviceWorker.getRegistrations()) await old.unregister();
}

/** Saves the newest sale screen on this device. Called each time it is opened. */
export const keepSalePage = () => tell("keep-sale-page");

/** Called at sign-out, so the next person on this device cannot open this shop. */
export const forgetShop = () => tell("forget-shop");

function watch(listener: () => void) {
  window.addEventListener("online", listener);
  window.addEventListener("offline", listener);
  return () => {
    window.removeEventListener("online", listener);
    window.removeEventListener("offline", listener);
  };
}

export function useIsOnline(): boolean {
  return useSyncExternalStore(
    watch,
    () => navigator.onLine,
    () => true,
  );
}
