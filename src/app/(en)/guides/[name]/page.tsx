import { TopicPage, topicMetadata } from "@/components/site/topic-page";
import { lastWord, topicNamed, topicsOf } from "@/messages/topics";

// Looked at again every hour in case our WhatsApp number changed.
export const revalidate = 3600;
export const dynamicParams = false;

export const generateStaticParams = () => topicsOf("guide").map((key) => ({ name: lastWord(key) }));

export async function generateMetadata({ params }: PageProps<"/guides/[name]">) {
  return topicMetadata("en", topicNamed("guide", (await params).name));
}

export default async function Page({ params }: PageProps<"/guides/[name]">) {
  return <TopicPage locale="en" topic={topicNamed("guide", (await params).name)} />;
}
