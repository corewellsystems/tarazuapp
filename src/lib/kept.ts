"use client";

import { useSyncExternalStore } from "react";

/** Small texts that stay on this device, such as a basket, so closing the page does not lose them. */

const changed = "tarazu-kept";
/** Also used alone when the browser refuses to save, as in some private windows. */
const texts = new Map<string, string>();

export function readKept(key: string): string | null {
  const known = texts.get(key);
  if (known !== undefined) return known;
  let text: string | null = null;
  try {
    text = window.localStorage.getItem(key);
  } catch {}
  if (text !== null) texts.set(key, text);
  return text;
}

export function keep(key: string, text: string): void {
  texts.set(key, text);
  try {
    window.localStorage.setItem(key, text);
  } catch {}
  window.dispatchEvent(new Event(changed));
}

function listen(onChange: () => void) {
  // Another tab changed it.
  const fromOtherTab = () => {
    texts.clear();
    onChange();
  };
  window.addEventListener(changed, onChange);
  window.addEventListener("storage", fromOtherTab);
  return () => {
    window.removeEventListener(changed, onChange);
    window.removeEventListener("storage", fromOtherTab);
  };
}

/** The kept text, or `first` until there is one. */
export function useKept(key: string, first = ""): string {
  return useSyncExternalStore(listen, () => readKept(key) ?? first, () => first);
}
