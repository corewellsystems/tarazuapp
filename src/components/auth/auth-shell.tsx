import { LockKeyIcon } from "@phosphor-icons/react/ssr";
import { useTranslations } from "next-intl";
import { BalanceBeam } from "@/components/balance-beam";
import { HelpLink } from "@/components/help-link";
import { LanguageSwitch } from "@/components/language-switch";
import { Logo } from "@/components/logo";
import { PoweredBy } from "@/components/powered-by";
import { trustIcons } from "@/components/trust-points";

/** The frame for sign up, sign in and similar pages. */
export function AuthShell({ title, text, children }: { title: string; text?: string; children: React.ReactNode }) {
  const t = useTranslations("Trust");
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_minmax(0,26rem)_1fr] lg:gap-0 xl:grid-cols-2">
      <div className="flex flex-col px-5 sm:px-10 lg:col-span-2 xl:col-span-1">
        <header className="flex items-center justify-between gap-4 py-5">
          <Logo className="h-7 sm:h-9" />
          <LanguageSwitch />
        </header>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
          <h1 className="text-2xl font-semibold">{title}</h1>
          {text && <p className="mt-1 text-soft">{text}</p>}
          <div className="mt-6">{children}</div>
          <p className="mt-8 flex gap-2.5 border-t border-line pt-4 text-sm text-soft">
            <LockKeyIcon size={20} className="mt-0.5 shrink-0 text-paid" />
            {t("neverAsk")}
          </p>
        </main>
        <footer className="flex flex-wrap items-center justify-between gap-x-6 py-3">
          <PoweredBy />
          <HelpLink />
        </footer>
      </div>
      <div className="hidden flex-col items-center justify-center gap-12 border-s border-line bg-cream-fade px-10 lg:flex">
        <div aria-hidden className="w-full max-w-sm">
          <BalanceBeam total={1} paid={1} swings className="mx-auto w-4/5" />
        </div>
        <ul className="max-w-sm space-y-4">
          {(["encrypted", "apart", "yours"] as const).map((point) => {
            const Icon = trustIcons[point];
            return (
              <li key={point} className="flex items-center gap-3 text-lg font-semibold">
                <Icon size={26} className="shrink-0" />
                {t(point)}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
