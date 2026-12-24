import { useTranslations } from "next-intl";
import { siteUrl } from "@/lib/site";
import { mobileApp, planDetails, plans } from "@/shared/plans";

export const questionNumbers = [1, 2, 3, 4, 5, 6] as const;

/** Tells Google what this is, what it costs, and the answers to common questions. */
export function StructuredData() {
  const t = useTranslations("Home");
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Tarazu",
      alternateName: "ترازو",
      url: siteUrl,
      description: t("description"),
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web, Android",
      inLanguage: ["en", "ur"],
      publisher: { "@type": "Organization", name: "Corewell Systems", url: "https://www.corewellsystems.com" },
      offers: [...plans.map((plan) => [plan, planDetails[plan].monthlyPrice] as const), ["Android app, with any plan", mobileApp.monthlyPrice] as const].map(([name, price]) => ({
        "@type": "Offer",
        name,
        price: price / 100,
        priceCurrency: "PKR",
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: questionNumbers.map((number) => ({
        "@type": "Question",
        name: t(`q${number}`),
        acceptedAnswer: { "@type": "Answer", text: t(`a${number}`) },
      })),
    },
  ];
  // "<" is escaped so that no text can end the script early.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replaceAll("<", "\\u003c") }} />;
}
