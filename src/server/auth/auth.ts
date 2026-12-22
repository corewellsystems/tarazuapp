import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { bearer, captcha, emailOTP, haveIBeenPwned, twoFactor, username } from "better-auth/plugins";
import { uuidv7 } from "uuidv7";
import { db } from "../db/client";
import * as authTables from "../db/schema/auth";
import { sendMail } from "../mail";
import { signUpIsOpen } from "../sign-up";

const minutes = 60;
const days = 24 * 60 * minutes;

const codeSubjects = {
  "email-verification": "Your Tarazu code",
  "forget-password": "Reset your Tarazu password",
  "sign-in": "Your Tarazu code",
  "change-email": "Confirm your new email for Tarazu",
};

export const auth = betterAuth({
  appName: "Tarazu",
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg", schema: authTables }),
  // Not used by the app. A list of devices also holds other people's addresses in a shared demo login.
  disabledPaths: ["/list-sessions", "/sign-in/email-otp"],
  advanced: { database: { generateId: () => uuidv7() }, cookiePrefix: "tarazu" },

  user: {
    // Read with the session, but never accepted from a form.
    additionalFields: { isPlatformAdmin: { type: "boolean", input: false, defaultValue: false } },
  },
  session: {
    expiresIn: 30 * days,
    updateAge: 1 * days,
    // Saves a database trip on every page. A removed login stops within a minute.
    cookieCache: { enabled: true, maxAge: 1 * minutes },
  },
  emailAndPassword: {
    enabled: true,
    disableSignUp: !signUpIsOpen,
    requireEmailVerification: true,
    minPasswordLength: 8,
    revokeSessionsOnPasswordReset: true,
  },
  emailVerification: { sendOnSignUp: true, autoSignInAfterVerification: true },

  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/*": { window: 60, max: 8 },
      "/sign-up/*": { window: 10 * minutes, max: 6 },
      "/email-otp/*": { window: 60, max: 5 },
    },
  },

  plugins: [
    emailOTP({
      overrideDefaultEmailVerification: true,
      // A code never makes a new login. That is only for the sign-up page.
      disableSignUp: true,
      otpLength: 6,
      expiresIn: 10 * minutes,
      allowedAttempts: 5,
      sendVerificationOTP: ({ email, otp, type }) =>
        sendMail(
          email,
          codeSubjects[type],
          `Your Tarazu code is ${otp}. It works for 10 minutes.\n\nآپ کا ترازو کوڈ ${otp} ہے۔ یہ 10 منٹ تک چلے گا۔\n\nIf you did not ask for this, ignore this email.`,
        ),
    }),
    // Staff have no email, so they sign in with a username such as ali.bismillah
    username({ minUsernameLength: 5, maxUsernameLength: 60 }),
    twoFactor({ issuer: "Tarazu" }),
    haveIBeenPwned(),
    // The mobile app sends a token instead of a cookie.
    bearer(),
    captcha({
      provider: "cloudflare-turnstile",
      secretKey: process.env.TURNSTILE_SECRET_KEY!,
      endpoints: ["/sign-up/email", "/email-otp/request-password-reset"],
    }),
  ],
});
