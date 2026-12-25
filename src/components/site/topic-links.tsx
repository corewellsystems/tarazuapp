import { useLocale } from "next-intl";
import Link from "next/link";
import { topicFor, type TopicKey } from "@/messages/topics";
import { useSitePath } from "./site-frame";
import { heading, wide } from "./style";

/** Leads to other public pages, with one line about each. */
export function TopicLinks({ title, topics }: { title: string; topics: TopicKey[] }) {
  const locale = useLocale();
  const to = useSitePath();
  return (
    <section className={`${wide} py-16 lg:py-24`}>
      <h2 className={heading}>{title}</h2>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {topics.map((key) => {
          const topic = topicFor(locale, key);
          return (
            <li key={key}>
              <Link href={to(topic.path)} className="group flex h-full flex-col rounded-3xl border border-line bg-surface p-6 hover:border-ink">
                <span className="text-xl font-semibold underline-offset-4 group-hover:underline">{topic.name}</span>
                <span className="mt-1 text-soft">{topic.short}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
