import { TopicPage, topicMetadata } from "@/components/site/topic-page";

// Looked at again every hour in case our WhatsApp number changed.
export const revalidate = 3600;

export const metadata = topicMetadata("ur", "onlineStore");

export default function Page() {
  return <TopicPage locale="ur" topic="onlineStore" />;
}
