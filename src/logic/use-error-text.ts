import { useTranslations } from "next-intl";
import type { ApiError } from "@/lib/api";
import type { errors } from "@/messages/errors";

/** Turns an error code into words the person understands. */
export function useErrorText() {
  const t = useTranslations("Errors");
  return (error: ApiError) => {
    const code = error.code as keyof typeof errors;
    return t.has(code) ? t(code, { item: "", ...error.details }) : t("unexpected");
  };
}
