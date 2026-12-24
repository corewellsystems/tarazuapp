import { useState } from "react";
import type { ApiError, Method } from "@/lib/api";
import { callApi } from "./server";

/** Sends a change and remembers what went wrong. Gives null when it did not work. */
export function useSave<T = unknown>() {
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
    return result.data ?? ({} as T);
  }

  return { save, isSaving, error, setError };
}
