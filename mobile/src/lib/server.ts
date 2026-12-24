import Constants from "expo-constants";
import type { ApiResult, Method } from "@/lib/api";
import { appMark } from "@/shared/mobile-app";

export const server: string = Constants.expoConfig!.extra!.server;
export const appVersion = Constants.expoConfig!.version!;
export const userAgent = `${appMark}${appVersion} (Android)`;


/** The login and the place this phone works in. Only session.tsx changes it. */
export type Access = { token: string; branchId?: string; counterId?: string };
let access: Access | null = null;
export const setAccess = (next: Access | null) => void (access = next);
export const getAccess = () => access;

/** What to do when the server says this login cannot open the shop. */
let onClosedDoor: (code: string) => void = () => {};
export const whenClosedDoor = (listener: (code: string) => void) => void (onClosedDoor = listener);
const closedDoors = ["sign_in", "no_shop", "suspended", "seat_locked", "no_branch", "shop_closed", "app_locked"];

/** Sent with every request, by the app and by the pictures it shows. */
export function accessHeaders(): Record<string, string> {
  return {
    "User-Agent": userAgent,
    ...(access && { Authorization: `Bearer ${access.token}` }),
    ...(access?.branchId && { "x-branch": access.branchId }),
    ...(access?.counterId && { "x-counter": access.counterId }),
  };
}

/** Talks to our own API with the token. A lost connection, or no answer in time, is an ordinary error and not a crash. */
export async function callApi<T>(method: Method, path: string, body?: unknown, extraHeaders?: Record<string, string>, patience = 20_000): Promise<ApiResult<T>> {
  const isFile = body instanceof FormData;
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), patience);
  try {
    const response = await fetch(server + path, {
      method,
      // The cookies belong to the web pages inside the app. Here only the token counts.
      credentials: "omit",
      signal: stop.signal,
      headers: { ...accessHeaders(), ...(body && !isFile ? { "Content-Type": "application/json" } : {}), ...extraHeaders },
      body: isFile ? body : body === undefined ? undefined : JSON.stringify(body),
    });
    const json = await response.json();
    if (response.ok) return { data: json.data };
    if (closedDoors.includes(json.error.code)) onClosedDoor(json.error.code);
    return { error: json.error };
  } catch {
    return { error: { code: "offline" } };
  } finally {
    clearTimeout(timer);
  }
}

type Health = { oldestApp: string; helpWhatsapp: string | null };

export const askHealth = (): Promise<Health | null> =>
  fetch(`${server}/api/v1/health`, { credentials: "omit" })
    .then((response) => response.json())
    .then((health) => (health.ok ? health : null))
    .catch(() => null);
