import "server-only";
import { headers } from "next/headers";
import { appMark } from "@/shared/mobile-app";

/**
 * Does this request come from our mobile app? Its web pages carry the app's name,
 * and its own requests a token, which no browser sends. The app has its own menu,
 * does not sell plans, and opens only for shops that have it.
 */
export async function isInApp(): Promise<boolean> {
  const sent = await headers();
  return Boolean(sent.get("user-agent")?.includes(appMark) || sent.get("authorization")?.startsWith("Bearer "));
}
