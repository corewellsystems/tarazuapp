"use client";

import { useLocale } from "next-intl";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";

type Turnstile = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};

/** Cloudflare's check that this is a person. Most people see it pass by itself. */
export function BotCheck({ onToken }: { onToken: (token: string | null) => void }) {
  const locale = useLocale();
  const box = useRef<HTMLDivElement>(null);
  const [isReady, setReady] = useState(false);

  useEffect(() => {
    const turnstile = (window as { turnstile?: Turnstile }).turnstile;
    if (!isReady || !turnstile || !box.current) return;
    const id = turnstile.render(box.current, {
      sitekey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
      language: locale === "ur" ? "ur" : "en",
      theme: "light",
      callback: (token: string) => onToken(token),
      "expired-callback": () => onToken(null),
      "error-callback": () => onToken(null),
    });
    return () => turnstile.remove(id);
  }, [isReady, locale, onToken]);

  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={() => setReady(true)} />
      <div ref={box} className="mt-4 min-h-16" />
    </>
  );
}
