import { authErrorCode } from "@/logic/auth-errors";
import { getAccess, server, userAgent } from "./server";

/** Signing in and out. This part of the server works with cookies, and gives the token in its answer. */

type Answer = { token: string } | { needsCode: true } | { needsEmail: string } | { error: string };

async function ask(path: string, body: object): Promise<{ response: Response; json: { code?: string; twoFactorRedirect?: boolean } | null } | null> {
  try {
    const response = await fetch(`${server}/api/auth${path}`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json", Origin: server, "User-Agent": userAgent },
      body: JSON.stringify(body),
    });
    return { response, json: await response.json().catch(() => null) };
  } catch {
    return null;
  }
}

/** The same token as in the cookie, written the way a request needs it. */
export const readToken = (text: string) => decodeURIComponent(text);

async function finish(path: string, body: object): Promise<Answer> {
  const answer = await ask(path, body);
  if (!answer) return { error: "offline" };
  const { response, json } = answer;
  if (!response.ok) return { error: json?.code === "EMAIL_NOT_VERIFIED" ? json.code : authErrorCode({ code: json?.code, status: response.status }) };
  if (json?.twoFactorRedirect) return { needsCode: true };
  const token = response.headers.get("set-auth-token");
  return token ? { token: readToken(token) } : { error: "unexpected" };
}

/** Owners use an email, staff use a username. */
export async function signIn(login: string, password: string): Promise<Answer> {
  const who = login.trim();
  const isEmail = who.includes("@");
  const answer = await finish(isEmail ? "/sign-in/email" : "/sign-in/username", { [isEmail ? "email" : "username"]: who, password });
  if (!("error" in answer) || answer.error !== "EMAIL_NOT_VERIFIED") return answer;
  await ask("/email-otp/send-verification-otp", { email: who, type: "email-verification" });
  return { needsEmail: who };
}

/** The code from an authenticator app, as the second step. */
export const confirmAppCode = (code: string) => finish("/two-factor/verify-totp", { code: code.trim() });

/** One of the codes on paper, for when that app is not there. */
export const confirmBackupCode = (code: string) => finish("/two-factor/verify-backup-code", { code: code.trim() });

/** Ends the login on the server too, so the token is worth nothing afterwards. */
export async function endLogin(): Promise<void> {
  const token = getAccess()?.token;
  if (!token) return;
  await fetch(`${server}/api/auth/sign-out`, {
    method: "POST",
    credentials: "omit",
    headers: { "Content-Type": "application/json", Origin: server, Authorization: `Bearer ${token}` },
    body: "{}",
  }).catch(() => null);
}
