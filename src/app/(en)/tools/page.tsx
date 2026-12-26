import { HubPage, hubMetadata } from "@/components/site/hub-page";

// Looked at again every hour in case our WhatsApp number changed.
export const revalidate = 3600;

export const metadata = hubMetadata("en", "tool");

export default function Page() {
  return <HubPage locale="en" kind="tool" />;
}
