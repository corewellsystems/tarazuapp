import { RomanPage, romanMetadata } from "@/components/site/topic-page";

// Looked at again every hour in case our WhatsApp number changed.
export const revalidate = 3600;

export const metadata = romanMetadata("home");

export default function Page() {
  return <RomanPage name="home" />;
}
