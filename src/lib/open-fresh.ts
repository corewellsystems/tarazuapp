"use client";

/**
 * Opens a page with a full reload. Used when the signed-in person changes, so
 * nothing from before stays on screen or in memory.
 */
export function openFresh(path: "/app" | "/login" | "/ready" | "/blocked/shop_closed"): void {
  window.location.assign(path);
}
