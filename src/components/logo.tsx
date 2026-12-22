import { useTranslations } from "next-intl";

/** A weighing scale that is also the letter T, with the name beside it. */
export function Logo() {
  const t = useTranslations("Common");
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark className="h-8 w-8" />
      <span className="text-xl font-semibold">{t("name")}</span>
    </span>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <g className="fill-ink">
        <rect x="1" y="4" width="30" height="4.5" rx="2.25" />
        <rect x="13.75" y="4" width="4.5" height="26" rx="2.25" />
      </g>
      <g className="fill-brass">
        <path d="M1 13.5h10.5a5.25 6 0 0 1-10.5 0Z" />
        <path d="M20.5 13.5H31a5.25 6 0 0 1-10.5 0Z" />
      </g>
    </svg>
  );
}
