import { RomanPage, romanMetadata } from "@/components/site/topic-page";
import { romanPages, type RomanName } from "@/messages/topics/roman";

// Looked at again every hour in case our WhatsApp number changed.
export const revalidate = 3600;
export const dynamicParams = false;

export const generateStaticParams = () => Object.keys(romanPages).filter((name) => name !== "home").map((name) => ({ name }));

export async function generateMetadata({ params }: PageProps<"/roman-urdu/[name]">) {
  return romanMetadata((await params).name as RomanName);
}

export default async function Page({ params }: PageProps<"/roman-urdu/[name]">) {
  return <RomanPage name={(await params).name as RomanName} />;
}
