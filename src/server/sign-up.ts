import "server-only";
import { isLocalTest } from "./local-test";

/**
 * New shops can join only when the email code and the check for robots really
 * work. Cloudflare's test keys start with "1x" and let everyone through.
 */
export const signUpIsOpen =
  isLocalTest || Boolean(process.env.RESEND_API_KEY && process.env.TURNSTILE_SECRET_KEY && !process.env.TURNSTILE_SECRET_KEY.startsWith("1x"));
