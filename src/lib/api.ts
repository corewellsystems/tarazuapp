"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { errors } from "@/messages/errors";

export type ApiError = { code: string; fields?: string[]; details?: Record<string, string | number> };
export type ApiResult<T> = { data: T; error?: undefined } | { data?: undefined; error: ApiError };
export type Method = "GET" | "POST" | "PATCH" | "DELETE";

/** Talks to our own API. A lost connection is an ordinary error, not a crash. */
export async function callApi<T>(method: Method, path: string, body?: unknown, extraHeaders?: Record<string, string>): Promise<ApiResult<T>> {
  const isFile = body instanceof FormData;
  try {
    const response = await fetch(path, {
      method,
      headers: { ...(body && !isFile ? { "Content-Type": "application/json" } : {}), ...extraHeaders },
      body: isFile ? body : body === undefined ? undefined : JSON.stringify(body),
    });
    const json = await response.json();
    return response.ok ? { data: json.data } : { error: json.error };
  } catch {
    return { error: { code: "offline" } };
  }
}

/** Turns an error code into words the person understands. */
export function useErrorText() {
  const t = useTranslations("Errors");
  return (error: ApiError) => {
    const code = error.code as keyof typeof errors;
    return t.has(code) ? t(code, { item: "", ...error.details }) : t("unexpected");
  };
}

/** Saves something, then refreshes the page so every number on it is new. */
export function useSave<T = unknown>() {
  const router = useRouter();
  const [isSaving, setSaving] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  async function save(method: Method, path: string, body?: unknown): Promise<T | null> {
    setSaving(true);
    setError(null);
    const result = await callApi<T>(method, path, body);
    setSaving(false);
    if (result.error) {
      setError(result.error);
      return null;
    }
    router.refresh();
    return result.data ?? ({} as T);
  }

  return { save, isSaving, error, setError };
}
