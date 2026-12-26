"use client";

import { CheckIcon, CopyIcon, WhatsappLogoIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, SelectField } from "@/components/ui/field";
import type { SiteLanguage } from "@/lib/site";
import { openWhatsapp } from "@/lib/whatsapp";
import { reminderMessages } from "@/messages/reminder-messages";
import { ToolBox } from "./box";

const blanks = ["name", "amount", "date", "shop"] as const;

/** Messages that ask for udhaar. The name and the amount are written once, and every message has them. */
export default function Reminders({ language: pageLanguage }: { language: SiteLanguage }) {
  const t = useTranslations("Tools");
  const [language, setLanguage] = useState(pageLanguage);
  const [filled, setFilled] = useState<Partial<Record<(typeof blanks)[number], string>>>({});
  const [phone, setPhone] = useState("");
  const [copied, setCopied] = useState(-1);

  const write = (text: string) => blanks.reduce((message, blank) => message.replaceAll(`[${blank}]`, filled[blank]?.trim() || `[${t(`blank_${blank}`)}]`), text);

  return (
    <ToolBox>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {blanks.map((blank) => (
          <Field key={blank} label={t(`write_${blank}`)} value={filled[blank] ?? ""} onChange={(event) => setFilled({ ...filled, [blank]: event.target.value })} maxLength={60} dir="auto" />
        ))}
        <Field label={t("write_phone")} value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" dir="ltr" maxLength={20} />
        <SelectField
          label={t("messageLanguage")}
          value={language}
          onChange={(event) => setLanguage(event.target.value as SiteLanguage)}
          options={[
            { value: "ur", label: "اردو" },
            { value: "roman", label: "Roman Urdu" },
            { value: "en", label: "English" },
          ]}
        />
      </div>

      <ol className="mt-8 grid gap-4 lg:grid-cols-2">
        {reminderMessages.map(({ when, text }, index) => {
          const message = write(text[language]);
          return (
            <li key={when.en} lang={language === "ur" ? "ur" : "en"} dir={language === "ur" ? "rtl" : "ltr"} className="flex flex-col rounded-2xl border border-line bg-canvas p-5">
              <h2 className="font-semibold">
                {index + 1}. {when[language]}
              </h2>
              <p className="mt-2 mb-4">{message}</p>
              <div className="mt-auto flex flex-wrap gap-2">
                <Button
                  size="small"
                  onClick={async () => {
                    await navigator.clipboard.writeText(message);
                    setCopied(index);
                  }}
                >
                  {copied === index ? <CheckIcon size={18} weight="bold" /> : <CopyIcon size={18} />}
                  {t(copied === index ? "copied" : "copyText")}
                </Button>
                <Button size="small" onClick={() => openWhatsapp(phone, message)}>
                  <WhatsappLogoIcon size={18} />
                  {t("sendWhatsapp")}
                </Button>
              </div>
            </li>
          );
        })}
      </ol>
    </ToolBox>
  );
}
