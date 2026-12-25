import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { siteUrl } from "@/lib/site";
import { openStore } from "@/server/services/store";
import { signedInCustomer } from "@/server/services/store-customers";
import { StoreFront } from "./store-front";

/** Read once for both the page and its search tags. */
const openOnce = cache(openStore);

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const store = await openOnce(slug);
  if (!store) return { robots: { index: false } };
  const description = store.tagline ?? store.about?.slice(0, 150);
  const picture = store.hasBanner ? "banner" : store.hasLogo ? "logo" : null;
  return {
    metadataBase: new URL(siteUrl),
    title: store.name,
    description,
    robots: store.isDemo ? { index: false } : undefined,
    alternates: { canonical: `/shop/${slug}` },
    openGraph: { title: store.name, description, images: picture ? [`/api/public/stores/${slug}/pictures/${picture}`] : undefined },
  };
}

export default async function ShopPage({ params }: PageProps<"/shop/[slug]">) {
  const { slug } = await params;
  const [store, customer] = await Promise.all([openOnce(slug), signedInCustomer(slug)]);
  if (!store) notFound();
  return <StoreFront store={store} customer={customer} />;
}
