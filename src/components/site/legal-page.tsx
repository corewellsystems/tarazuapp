import { useLocale } from "next-intl";
import { HelpLink } from "@/components/help-link";
import { When } from "@/components/ui/when";
import { legalUpdated, privacy, terms } from "@/messages/legal";
import { SiteFrame } from "./site-frame";

/** Terms and privacy share one plain, readable layout. */
export function LegalPage({ page }: { page: "terms" | "privacy" }) {
  const locale = useLocale();
  const document = (page === "terms" ? terms : privacy)[locale];
  return (
    <SiteFrame path={`/${page}`}>
      <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
        <h1 className="text-2xl font-semibold">{document.title}</h1>
        <p className="text-soft">
          {document.updated}: <When at={legalUpdated} />
        </p>
        <ol className="mt-8 space-y-7">
          {document.sections.map((section, index) => (
            <li key={section.title}>
              <h2 className="text-lg font-semibold">
                {index + 1}. {section.title}
              </h2>
              <p className="mt-1">{section.text}</p>
            </li>
          ))}
        </ol>
        <HelpLink className="mt-8 font-semibold text-ink!" />
      </main>
    </SiteFrame>
  );
}
