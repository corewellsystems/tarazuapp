import { HubPage, hubMetadata } from "@/components/site/hub-page";

// Looked at again every hour in case our WhatsApp number changed.
export const revalidate = 3600;

export const metadata = hubMetadata("ur", "guide");

export default function Page() {
  return <HubPage locale="ur" kind="guide" />;
}
