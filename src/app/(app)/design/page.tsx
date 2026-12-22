import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { LanguageSwitch } from "@/components/language-switch";
import { Logo, LogoMark } from "@/components/logo";
import { PoweredBy } from "@/components/powered-by";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { BillPreview } from "./bill-preview";

const colours = [
  ["brass", "bg-brass"],
  ["ink", "bg-ink"],
  ["paid", "bg-paid"],
  ["owed", "bg-owed"],
  ["canvas", "bg-canvas"],
] as const;

/** Shows every building block in one place. Only works while developing. */
export default async function DesignPage() {
  if (process.env.NODE_ENV === "production") notFound();
  const t = await getTranslations("Design");

  return (
    <div className="mx-auto max-w-5xl px-5 pb-10 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 py-5">
        <Logo />
        <LanguageSwitch />
      </header>

      <h1 className="mt-6 text-2xl font-semibold">{t("title")}</h1>
      <p className="text-soft">{t("text")}</p>

      <Section title={t("try")} text={t("tryText")}>
        <BillPreview />
      </Section>

      <Section title={t("buttons")}>
        <div className="flex flex-wrap gap-3">
          <Button look="main">{t("main")}</Button>
          <Button>{t("second")}</Button>
          <Button look="danger">{t("danger")}</Button>
          <Button look="main" disabled>
            {t("disabled")}
          </Button>
        </div>
      </Section>

      <Section title={t("fields")}>
        <div className="grid max-w-2xl gap-5 sm:grid-cols-2">
          <Field label={t("shopName")} hint={t("shopNameHint")} />
          <Field label={t("phone")} error={t("phoneError")} defaultValue="0300 12" inputMode="tel" dir="ltr" />
        </div>
      </Section>

      <Section title={t("colours")}>
        <ul className="flex flex-wrap gap-5">
          {colours.map(([name, colour]) => (
            <li key={name}>
              <span className={`block h-16 w-28 rounded-lg border border-line ${colour}`} />
              <span className="text-sm">{t(name)}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={t("logo")}>
        <div className="flex flex-wrap items-end gap-8">
          <LogoMark className="h-24 w-24" />
          <LogoMark className="h-12 w-12" />
          <LogoMark className="h-6 w-6" />
          <LogoMark className="h-4 w-4" />
          <Logo />
        </div>
      </Section>

      <Section title={t("sizes")}>
        <p className="text-2xl font-semibold">{t("shopNameHint")}</p>
        <p className="text-xl font-semibold">{t("shopNameHint")}</p>
        <p className="text-lg">{t("shopNameHint")}</p>
        <p>{t("shopNameHint")}</p>
        <p className="text-sm text-soft">{t("shopNameHint")}</p>
      </Section>

      <footer className="mt-12 border-t border-line pt-3">
        <PoweredBy />
      </footer>
    </div>
  );
}

function Section({ title, text, children }: { title: string; text?: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="text-xl font-semibold">{title}</h2>
      {text && <p className="text-soft">{text}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}
