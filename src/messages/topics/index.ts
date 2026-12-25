import type { PhoneScreen } from "@/components/site/phone-shot";
import type { Locale } from "@/i18n/locales";
import { fillPrices } from "@/lib/price-words";
import type { PublicPath } from "@/lib/public-pages";
import { about } from "./about";
import { garments } from "./garments";
import { kiryana } from "./kiryana";
import { pos } from "./pos";
import { pricing } from "./pricing";
import { udhaar } from "./udhaar";

type Both = readonly [en: string, ur: string];

/** One part of a page: a heading, and any of these under it. */
export type TopicPart<T = Both> = {
  title: T;
  text?: T;
  steps?: readonly T[];
  points?: readonly T[];
  /** What it does not do. We say it, so nobody pays for the wrong thing. */
  limits?: readonly T[];
  rows?: readonly (readonly [name: T, value: T])[];
  /** Ends with the table of all plans. */
  withPlans?: boolean;
};

/** A public page about one thing people search for. Write only what the system really does. */
export type Topic<T = Both> = {
  path: PublicPath;
  /** Its name in menus, and one line about it. */
  name: T;
  short: T;
  /** What a search engine shows. */
  title: T;
  description: T;
  headline: T;
  /** The whole answer in a few plain sentences, for a reader who goes no further. */
  answer: T;
  picture: PhoneScreen;
  parts: readonly TopicPart<T>[];
  questions: readonly (readonly [question: T, answer: T])[];
};

const topics = { pos, kiryana, garments, udhaar, pricing, about } satisfies Record<string, Topic>;
export type TopicKey = keyof typeof topics;
export const topicKeys = Object.keys(topics) as TopicKey[];

/** One page's texts in one language, with the prices filled in. */
export function topicFor(locale: Locale, key: TopicKey): Topic<string> {
  const topic: Topic = topics[key];
  const say = (text: Both) => fillPrices(text[locale === "ur" ? 1 : 0]);
  const sayPair = ([first, second]: readonly [Both, Both]) => [say(first), say(second)] as const;
  return {
    path: topic.path,
    name: say(topic.name),
    short: say(topic.short),
    title: say(topic.title),
    description: say(topic.description),
    headline: say(topic.headline),
    answer: say(topic.answer),
    picture: topic.picture,
    parts: topic.parts.map((part) => ({
      title: say(part.title),
      text: part.text && say(part.text),
      steps: part.steps?.map(say),
      points: part.points?.map(say),
      limits: part.limits?.map(say),
      rows: part.rows?.map(sayPair),
      withPlans: part.withPlans,
    })),
    questions: topic.questions.map(sayPair),
  };
}
