"use client";

import { emailOTPClient, twoFactorClient, usernameClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({ plugins: [emailOTPClient(), usernameClient(), twoFactorClient()] });

/** The login library's codes, as our own error codes. */
const codes: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "wrong_login",
  INVALID_USERNAME_OR_PASSWORD: "wrong_login",
  INVALID_PASSWORD: "wrong_login",
  INVALID_USERNAME: "wrong_login",
  USER_ALREADY_EXISTS: "email_used",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "email_used",
  INVALID_OTP: "wrong_code",
  OTP_EXPIRED: "wrong_code",
  TOO_MANY_ATTEMPTS: "wrong_code",
  INVALID_CODE: "wrong_code",
  PASSWORD_COMPROMISED: "weak_password",
  MISSING_RESPONSE: "bot_check",
  VERIFICATION_FAILED: "bot_check",
};

export function authErrorCode(error: { code?: string; status?: number }): string {
  if (error.status === 429) return "too_many";
  if (error.status === 0 || error.status === undefined) return "offline";
  return codes[error.code ?? ""] ?? "unexpected";
}
