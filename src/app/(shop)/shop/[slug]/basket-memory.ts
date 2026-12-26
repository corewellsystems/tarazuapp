"use client";

import { keep, readKept, useKept } from "@/lib/kept";

/** The basket stays on this device, so closing the page does not empty it. */
const keyOf = (slug: string) => `basket:${slug}`;

function countsIn(text: string): Record<string, number> {
  try {
    const saved: unknown = JSON.parse(text);
    if (typeof saved !== "object" || saved === null) return {};
    return Object.fromEntries(Object.entries(saved).filter(([, count]) => Number.isInteger(count) && count > 0));
  } catch {
    return {};
  }
}

export const saveCounts = (slug: string, counts: Record<string, number>) => keep(keyOf(slug), JSON.stringify(counts));
export const savedCounts = (slug: string) => countsIn(readKept(keyOf(slug)) ?? "{}");
export const useSavedCounts = (slug: string) => countsIn(useKept(keyOf(slug), "{}"));
