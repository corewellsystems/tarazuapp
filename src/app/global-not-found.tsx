import type { Metadata } from "next";
import { Logo } from "@/components/logo";
import { PoweredBy } from "@/components/powered-by";
import { RootShell } from "@/components/root-shell";
import { LinkButton } from "@/components/ui/button";
import { common } from "@/messages/common";
import "./globals.css";

export const metadata: Metadata = { title: "Tarazu", robots: { index: false } };

/** For an address that does not exist. It is made before anyone's language is known, so it shows both. */
export default function NotFoundPage() {
  return (
    <RootShell locale="en" areas={["Common"]}>
      <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-6 px-5 text-center">
        <Logo />
        <div>
          <h1 className="text-2xl font-semibold">{common.pageMissing[0]}</h1>
          <p className="mt-1 text-soft">{common.pageMissingText[0]}</p>
        </div>
        <div lang="ur" dir="rtl" className="leading-loose">
          <p className="text-xl leading-loose font-semibold">{common.pageMissing[1]}</p>
          <p className="text-soft">{common.pageMissingText[1]}</p>
        </div>
        <LinkButton href="/" look="main">
          {common.goHome[0]} · {common.goHome[1]}
        </LinkButton>
        <PoweredBy />
      </main>
    </RootShell>
  );
}
