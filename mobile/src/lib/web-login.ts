import TarazuPhone from "../../modules/tarazu-phone";
import { locale } from "./language";
import { readToken } from "./login";
import { getAccess, server, type Access } from "./server";

/** The web pages inside the app are signed in with the same login, through their cookies. */

const isSafe = server.startsWith("https://");
const loginCookie = `${isSafe ? "__Secure-" : ""}tarazu.session_token`;

/** Called before a web page opens. */
export function signInPages(): void {
  const access = getAccess();
  const safely = isSafe ? "; Secure" : "";
  const cookie = (name: string, value: string | undefined, rest = "") => (value ? [`${name}=${value}; Path=/; SameSite=Lax${safely}${rest}`] : []);
  TarazuPhone.setCookies(server, [
    ...cookie(loginCookie, access ? encodeURIComponent(access.token) : undefined, "; HttpOnly"),
    ...cookie("branch", access?.branchId),
    ...cookie("counter", access?.counterId),
    ...cookie("lang", locale),
  ]);
}

/** The login and place of the pages. New after signing up, changing the password, or choosing another counter there. */
export function pageAccess(): Access | null {
  const cookies = new Map((TarazuPhone.readCookies(server) ?? "").split("; ").map((cookie) => [cookie.slice(0, cookie.indexOf("=")), cookie.slice(cookie.indexOf("=") + 1)]));
  const token = cookies.get(loginCookie);
  return token ? { token: readToken(token), branchId: cookies.get("branch"), counterId: cookies.get("counter") } : null;
}

export const signOutPages = () => TarazuPhone.clearCookies();
