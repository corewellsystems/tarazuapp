import type { errors } from "@/messages/errors";

export type ErrorCode = keyof typeof errors;

/**
 * Something the person can understand and fix. Apps show their own English or
 * Urdu text for the code.
 */
export class AppError extends Error {
  constructor(
    readonly code: ErrorCode,
    readonly status = 400,
    readonly details: Record<string, string | number> = {},
  ) {
    super(code);
  }
}
