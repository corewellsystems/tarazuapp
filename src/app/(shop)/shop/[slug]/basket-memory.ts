"use client";

import { useSyncExternalStore } from "react";

/** The basket stays on this device, so closing the page does not empty it. */

const changed = "tarazu-basket";
/** Also used alone when the browser refuses to save, as in some private windows. */
const texts = new Map<string, string>();
const keyOf = (slug: string) => `basket:${slug}`;

function read(slug: string): string {
  const known = texts.get(slug);
  if (known !== undefined) return known;
  let text = "{}";
  try {
    text = window.localStorage.getItem(keyOf(slug)) ?? "{}";
  } catch {}
  texts.set(slug, text);
  return text;
}

function countsIn(text: string): Record<string, number> {
  try {
    const saved: unknown = JSON.parse(text);
    if (typeof saved !== "object" || saved === null) return {};
    return Object.fromEntries(Object.entries(saved).filter(([, count]) => Number.isInteger(count) && count > 0));
  } catch {
    return {};
  }
}

export function saveCounts(slug: string, counts: Record<string, number>): void {
  const text = JSON.stringify(counts);
  texts.set(slug, text);
  try {
    window.localStorage.setItem(keyOf(slug), text);
  } catch {}
  window.dispatchEvent(new Event(changed));
}

export const savedCounts = (slug: string) => countsIn(read(slug));

function listen(onChange: () => void) {
  // Another tab of the same shop changed the basket.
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

export function useSavedCounts(slug: string): Record<string, number> {
  const text = useSyncExternalStore(listen, () => read(slug), () => "{}");
  return countsIn(text);
}
