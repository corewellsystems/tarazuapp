import { useTranslations } from "next-intl";
import { Field } from "@/components/ui/field";

/** The box for a 6-digit code. Phones offer to fill it in from the message. */
export function CodeField({ label }: { label?: string }) {
  const t = useTranslations("Account");
  return (
    <Field
      label={label ?? t("code")}
      name="code"
      required
      inputMode="numeric"
      autoComplete="one-time-code"
      pattern="[0-9]{6}"
      maxLength={6}
      dir="ltr"
      autoFocus
    />
  );
}

/** Only while testing on this PC, where codes do not go to a real email. */
export function TestInboxLink() {
  const t = useTranslations("Account");
  return (
    <p className="mt-4 rounded-xl bg-brass-tint px-4 py-2.5 text-sm">
      <a href="/dev/mail" target="_blank" className="font-medium underline underline-offset-4">
        {t("testInbox")}
      </a>
    </p>
  );
}
