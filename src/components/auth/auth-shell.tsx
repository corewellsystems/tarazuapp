import { BalanceBeam } from "@/components/balance-beam";
import { HelpLink } from "@/components/help-link";
import { LanguageSwitch } from "@/components/language-switch";
import { Logo } from "@/components/logo";
import { PoweredBy } from "@/components/powered-by";

/** The frame for sign up, sign in and similar pages. */
export function AuthShell({ title, text, children }: { title: string; text?: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_minmax(0,26rem)_1fr] lg:gap-0 xl:grid-cols-2">
      <div className="flex flex-col px-5 sm:px-10 lg:col-span-2 xl:col-span-1">
        <header className="flex items-center justify-between gap-4 py-5">
          <Logo />
          <LanguageSwitch />
        </header>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
          <h1 className="text-2xl font-semibold">{title}</h1>
          {text && <p className="mt-1 text-soft">{text}</p>}
          <div className="mt-6">{children}</div>
        </main>
        <footer className="flex flex-wrap items-center justify-between gap-x-6 py-3">
          <PoweredBy />
          <HelpLink />
        </footer>
      </div>
      <div aria-hidden className="hidden items-center justify-center bg-brass lg:flex">
        <BalanceBeam total={1} paid={1} look="ink" className="w-3/4 max-w-md" />
      </div>
    </div>
  );
}
