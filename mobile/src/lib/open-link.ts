import { router, type Href } from "expo-router";

/** The website's addresses that this app shows with its own screens. */
export const ownScreens: Record<string, Href> = {
  "/app": "/",
  "/app/sell": "/sell",
  "/app/sales": "/sales",
  "/app/khata": "/khata",
  "/app/items": "/items",
  "/app/items/new": "/items/edit",
  "/app/money": "/money",
  "/app/register": "/register",
  "/app/store": "/orders",
};

/** Opens one of the website's addresses: here if the app has that screen, or else as a page. */
export function openLink(link: string): void {
  router.push(ownScreens[link] ?? { pathname: "/page", params: { path: link } });
}
