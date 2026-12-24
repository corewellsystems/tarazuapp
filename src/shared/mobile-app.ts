/** What the website and the mobile app must agree on. */

/** The app adds this and its version to the browser name of the web pages inside it. */
export const appMark = "TarazuApp/";

/** Raise this when an old app can no longer work with the server. Older ones then ask for an update. */
export const oldestApp = "1.0.0";

/** Is version `a` older than `b`? Both look like 1.12.0. */
export function isOlder(a: string, b: string): boolean {
  const [left, right] = [a, b].map((version) => version.split(".").map(Number));
  const at = right!.findIndex((part, index) => part !== (left![index] ?? 0));
  return at >= 0 && (left![at] ?? 0) < right![at]!;
}

/** What a web page inside the app may ask the app to do. Neither works in a web page there. */
export type AppRequest = { kind: "print" } | { kind: "save"; fileName: string; base64: string };
