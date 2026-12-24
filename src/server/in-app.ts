import "server-only";
import { headers } from "next/headers";
import { appMark } from "@/shared/mobile-app";

/**
 * Is this page open inside our mobile app? The app has its own menu, and app
 * stores do not let an app sell plans. This only changes what is shown, so it
 * does not matter that a browser could pretend.
 */
export async function isInApp(): Promise<boolean> {
  return Boolean((await headers()).get("user-agent")?.includes(appMark));
}
