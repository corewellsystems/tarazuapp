import { useTranslations } from "next-intl";
import { logoBox, markBox, markShapes, nameShapes } from "@/lib/logo-shapes";

/** The scale with the name beside it. It is the same in both languages. */
export function Logo({ className = "h-8" }: { className?: string }) {
  const t = useTranslations("Common");
  return (
    <svg viewBox={logoBox} role="img" aria-label={t("name")} className={`w-auto ${className}`}>
      <Mark />
      <path d={nameShapes.tarazu} className="fill-ink" />
      <path d={nameShapes.app} className="fill-brass" />
    </svg>
  );
}

/** The scale alone, for small places. */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox={markBox} aria-hidden className={`w-auto ${className}`}>
      <Mark />
    </svg>
  );
}

function Mark() {
  return (
    <>
      <path d={markShapes.stand + markShapes.beam} className="fill-ink" />
      <path d={markShapes.leftPan + markShapes.rightPan} className="fill-brass" />
      <Tick />
    </>
  );
}

/** The ribbon that folds out of the left pan and becomes a tick. */
export function Tick() {
  return (
    <>
      <path d={markShapes.tickBack} className="fill-brass-fold" />
      <path d={markShapes.tickFold} className="fill-brass-shade" />
      <path d={markShapes.tick} className="fill-brass" />
    </>
  );
}
