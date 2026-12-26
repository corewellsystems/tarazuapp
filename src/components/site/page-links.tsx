import { useLocale } from "next-intl";
import type { Locale } from "@/i18n/locales";
import { addressIn } from "@/lib/site";
import { topicFor, type TopicKey } from "@/messages/topics";

export type PageLink = { href: string; name: string; short: string };

export const linkTo = (locale: Locale, key: TopicKey): PageLink => {
  const { path, name, short } = topicFor(locale, key);
  return { href: addressIn(locale, path), name, short };
};

/** Leads to other public pages, with one line about each. `className` gives the columns. */
export function PageLinks({ pages, className }: { pages: PageLink[]; className: string }) {
  return (
    <ul className={`grid gap-4 ${className}`}>
      {pages.map(({ href, name, short }) => (
        <li key={href}>
          <a href={href} className="group flex h-full flex-col rounded-3xl border border-line bg-surface p-6 hover:border-ink">
            <span className="text-xl font-semibold underline-offset-4 group-hover:underline">{name}</span>
            <span className="mt-1 text-soft">{short}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function TopicLinks({ topics, className }: { topics: TopicKey[]; className: string }) {
  const locale = useLocale();
  return <PageLinks pages={topics.map((key) => linkTo(locale, key))} className={className} />;
}
