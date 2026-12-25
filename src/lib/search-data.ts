import { mobileApp, planDetails, plans } from "@/shared/plans";
import { siteUrl } from "./site";

/**
 * What we tell search engines about ourselves, in the schema.org words they read.
 * Only true things that a visitor can also see on the page. No ratings until we have real ones.
 */
const makerId = `${siteUrl}/#organization`;
const productId = `${siteUrl}/#software`;

export const siteData = {
  "@type": "WebSite",
  "@id": `${siteUrl}/#website`,
  name: "Tarazu",
  alternateName: ["ترازو", "Tarazu App", "tarazuapp.com"],
  url: `${siteUrl}/`,
  inLanguage: ["en", "ur"],
  publisher: { "@id": makerId },
};

export function organizationData(whatsapp: string | null) {
  return {
    "@type": "Organization",
    "@id": makerId,
    name: "Tarazu",
    alternateName: "ترازو",
    url: `${siteUrl}/`,
    logo: `${siteUrl}/apple-icon`,
    parentOrganization: { "@type": "Organization", name: "Corewell Systems", url: "https://www.corewellsystems.com" },
    areaServed: { "@type": "Country", name: "Pakistan" },
    contactPoint: whatsapp ? { "@type": "ContactPoint", contactType: "customer support", telephone: `+${whatsapp}`, availableLanguage: ["en", "ur"] } : undefined,
  };
}

/** `monthlyPrice` is in paisa, as everywhere. */
const offer = (name: string, monthlyPrice: number) => ({
  "@type": "Offer",
  name,
  price: monthlyPrice / 100,
  priceCurrency: "PKR",
  url: `${siteUrl}/pricing`,
  priceSpecification: { "@type": "UnitPriceSpecification", price: monthlyPrice / 100, priceCurrency: "PKR", unitCode: "MON", unitText: "month" },
});
const appOffer = offer("Android app, with any plan", mobileApp.monthlyPrice);

export const softwareData = (description: string) => ({
  "@type": "SoftwareApplication",
  "@id": productId,
  name: "Tarazu",
  alternateName: "ترازو",
  url: `${siteUrl}/`,
  description,
  image: `${siteUrl}/opengraph-image`,
  applicationCategory: "BusinessApplication",
  applicationSubCategory: "Point of sale software",
  operatingSystem: "Any web browser, Android 7 or newer",
  inLanguage: ["en", "ur"],
  publisher: { "@id": makerId, "@type": "Organization", name: "Tarazu" },
  offers: [...plans.map((plan) => offer(`${plan[0]!.toUpperCase()}${plan.slice(1)}`, planDetails[plan].monthlyPrice)), appOffer],
});

export const androidAppData = (description: string) => ({
  "@type": "MobileApplication",
  name: "Tarazu Android app",
  url: `${siteUrl}/android`,
  description,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Android 7 or newer",
  inLanguage: ["en", "ur"],
  isPartOf: { "@id": productId },
  offers: appOffer,
});

/** Where a page stands, from the front page down. The addresses are paths. */
export const breadcrumbData = (trail: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: trail.map(({ name, path }, index) => ({ "@type": "ListItem", position: index + 1, name, item: siteUrl + path })),
});

export const questionsData = (questions: readonly (readonly [question: string, answer: string])[]) => ({
  "@type": "FAQPage",
  mainEntity: questions.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })),
});
