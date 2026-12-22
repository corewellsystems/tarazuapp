import { useTranslations } from "next-intl";
import { trustIcons, trustPoints } from "@/components/trust-points";

/** What really protects a shop. Everything here is something the system does. */
export function Safety() {
  const t = useTranslations("Trust");
  return (
    <section id="safety" className="scroll-mt-20 border-y border-line bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
        <h2 className="text-2xl font-semibold text-balance">{t("title")}</h2>
        <p className="mt-2 text-lg text-soft">{t("text")}</p>
        <ul className="mt-10 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {trustPoints.map((point) => {
            const Icon = trustIcons[point];
            return (
              <li key={point} className="flex gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-paid-tint text-paid">
                  <Icon size={26} />
                </span>
                <div>
                  <h3 className="text-lg font-semibold">{t(point)}</h3>
                  <p className="mt-0.5 text-soft">{t(`${point}Text`)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
