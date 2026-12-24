"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useErrorText } from "@/logic/use-error-text";

type AuthFormProps = {
  submitLabel: string;
  /** Returns an error code, or nothing when it worked. */
  onSubmit: (values: Record<string, string>) => Promise<string | void>;
  notice?: string | null;
  children: React.ReactNode;
};

/** A plain form for sign-up and sign-in pages, with one button and one error line. */
export function AuthForm({ submitLabel, onSubmit, notice, children }: AuthFormProps) {
  const t = useTranslations("Common");
  const errorText = useErrorText();
  const [isBusy, setBusy] = useState(false);
  const [code, setCode] = useState<string | null>(null);

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        const values = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
        setBusy(true);
        setCode(null);
        const problem = await onSubmit(values).catch(() => "unexpected");
        if (problem) setCode(problem);
        // On success the page changes, so the button stays busy until it does.
        if (problem !== undefined) setBusy(false);
      }}
    >
      {children}
      {code ? (
        <p role="alert" className="mt-4 rounded-xl bg-owed-tint px-4 py-2.5 text-owed">
          {errorText({ code })}
        </p>
      ) : (
        notice && (
          <p role="status" className="mt-4 rounded-xl bg-paid-tint px-4 py-2.5 text-paid">
            {notice}
          </p>
        )
      )}
      <Button type="submit" look="main" disabled={isBusy} className="mt-5 w-full">
        {isBusy ? t("saving") : submitLabel}
      </Button>
    </form>
  );
}
