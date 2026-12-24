"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { BotCheck } from "@/components/auth/bot-check";
import { Field } from "@/components/ui/field";
import { useSave } from "@/lib/api";
import { whatsappLink } from "@/lib/whatsapp";
import { useErrorText } from "@/logic/use-error-text";

type Kind = "existing" | "new";
type CustomerLoginProps = {
  slug: string;
  whatsapp: string;
  /** Just ordered: their name and mobile are known, and the order goes under the login. */
  order?: { id: string; name: string; phone: string };
  onDone?: () => void;
};

/** Mobile number and password, only for this shop's store. */
export function CustomerLogin({ slug, whatsapp, order, onDone }: CustomerLoginProps) {
  const t = useTranslations("Shopfront");
  const tErrors = useTranslations("Errors");
  const errorText = useErrorText();
  const { save, isSaving, error, setError } = useSave();
  const [kind, setKind] = useState<Kind>(order ? "new" : "existing");
  const [name, setName] = useState(order?.name ?? "");
  const [phone, setPhone] = useState(order?.phone ?? "");
  const [password, setPassword] = useState("");
  const [botToken, setBotToken] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const wrong = (field: string) => (error?.fields?.includes(field) ? tErrors("fieldInvalid") : undefined);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const login = { kind, phone, password, orderId: order?.id ?? null, botToken };
    const done = await save("POST", `/api/public/stores/${slug}/customer`, kind === "new" ? { ...login, name } : login);
    if (done !== null) return onDone?.();
    // One check is good for one try only.
    setBotToken(null);
    setTries((old) => old + 1);
  }

  return (
    <form onSubmit={submit} noValidate>
      <div role="group" className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-canvas p-1">
        {(["existing", "new"] as const).map((one) => (
          <button
            key={one}
            type="button"
            aria-pressed={kind === one}
            onClick={() => {
              setKind(one);
              setError(null);
            }}
            className={`min-h-11 rounded-lg font-medium ${kind === one ? "bg-surface shadow-card" : "text-soft"}`}
          >
            {one === "new" ? t("newLogin") : t("signIn")}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {kind === "new" && <Field label={t("name")} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} error={wrong("name")} />}
        <Field label={t("phone")} type="tel" autoComplete="username" dir="ltr" placeholder="0300 1234567" value={phone} onChange={(event) => setPhone(event.target.value)} error={wrong("phone")} />
        <Field
          label={t("password")}
          type="password"
          dir="ltr"
          autoComplete={kind === "new" ? "new-password" : "current-password"}
          hint={kind === "new" ? t("passwordHint") : undefined}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={wrong("password")}
        />
      </div>
      <BotCheck key={tries} onToken={setBotToken} />
      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-owed-tint px-4 py-2.5 text-owed">
          {errorText(error)}
        </p>
      )}
      <button type="submit" disabled={isSaving || !botToken} className="mt-3 min-h-13 w-full rounded-xl bg-(--shop) px-5 text-lg font-semibold text-white disabled:bg-line disabled:text-soft">
        {kind === "new" ? t("makeLogin") : t("signIn")}
      </button>
      {kind === "existing" && (
        <a href={whatsappLink(whatsapp, t("forgotMessage"))} target="_blank" rel="noopener" className="mt-3 block text-center text-sm text-soft underline underline-offset-4">
          {t("forgot")}
        </a>
      )}
    </form>
  );
}
