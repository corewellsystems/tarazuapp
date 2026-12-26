import type { PhoneScreen } from "@/components/site/phone-shot";
import type { ToolName } from "@/components/tools";
import type { Locale } from "@/i18n/locales";
import { fillPrices } from "@/lib/price-words";
import type { PublicPath } from "@/lib/public-pages";
import { about } from "./about";
import { freePos } from "./free-pos";
import { garments } from "./garments";
import { hardwareGuide } from "./guide-hardware";
import { itemsGuide } from "./guide-items";
import { accountsGuide } from "./guide-accounts";
import { remindersGuide } from "./guide-reminders";
import { hubs } from "./hubs";
import { inventory } from "./inventory";
import { khataPc } from "./khata-pc";
import { kiryana } from "./kiryana";
import { onlineStore } from "./online-store";
import { pos } from "./pos";
import { pricing } from "./pricing";
import { barcodeTool } from "./tool-barcode";
import { billTool } from "./tool-bill";
import { calculatorTool } from "./tool-calculator";
import { cashTool } from "./tool-cash";
import { gazTool } from "./tool-gaz";
import { posterTool } from "./tool-poster";
import { profitTool } from "./tool-profit";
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
  /** For three columns or more. The first row names the columns. */
  table?: readonly (readonly T[])[];
  /** Ends with the table of all plans. */
  withPlans?: boolean;
  /** Where to go for more about this part. */
  next?: readonly [label: T, path: PublicPath];
};

/** A public page about one thing people search for. Write only what the system really does. */
export type Topic<T = Both> = {
  /** What Tarazu does, a free tool, a guide that helps any shop, or something about us. */
  kind: "product" | "tool" | "guide" | "company";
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
  /** A screen of the app beside the first words, or something that works under them. */
  picture?: PhoneScreen;
  tool?: ToolName;
  parts: readonly TopicPart<T>[];
  questions: readonly (readonly [question: T, answer: T])[];
};

const topics = {
  pos,
  freePos,
  kiryana,
  garments,
  udhaar,
  khataPc,
  inventory,
  onlineStore,
  calculatorTool,
  billTool,
  cashTool,
  profitTool,
  gazTool,
  barcodeTool,
  posterTool,
  itemsGuide,
  accountsGuide,
  remindersGuide,
  hardwareGuide,
  pricing,
  about,
} satisfies Record<string, Topic>;
export type TopicKey = keyof typeof topics;
export const topicKeys = Object.keys(topics) as TopicKey[];

export const topicsOf = (kind: Topic["kind"]) => topicKeys.filter((key) => topics[key].kind === kind);

/** Four pages to read after this one. It goes round the pages of the same kind, so that each of them is led to. */
export function readNext(key: TopicKey): TopicKey[] {
  const { kind } = topics[key];
  const row = topicsOf(kind === "company" ? "product" : kind);
  const place = row.indexOf(key);
  const others = [...row.slice(place + 1), ...row.slice(0, Math.max(place, 0))];
  return [...others, ...topicsOf("tool")].slice(0, 4);
}

/** The last word of a page's address, for the tools and guides, which share one page file. */
export const lastWord = (key: TopicKey) => topics[key].path.split("/").at(-1)!;
export const topicNamed = (kind: Topic["kind"], word: string) => topicsOf(kind).find((key) => lastWord(key) === word)!;

/** Turns every pair of texts into the one that is wanted, however deep it is. */
function pick(value: unknown, side: 0 | 1): unknown {
  if (Array.isArray(value)) {
    const isPair = value.length === 2 && value.every((text) => typeof text === "string");
    return isPair ? fillPrices(value[side] as string) : value.map((one) => pick(one, side));
  }
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, one]) => [key, pick(one, side)]));
  return value;
}

const sideOf = (locale: Locale) => (locale === "ur" ? 1 : 0);

/** One page's texts in one language, with the prices filled in. */
export const topicFor = (locale: Locale, key: TopicKey) => pick(topics[key], sideOf(locale)) as Topic<string>;

/** The page that lists all tools, or all guides. */
export type HubKind = keyof typeof hubs;
export type Hub = { path: PublicPath; name: string; title: string; description: string; headline: string; answer: string };
export const hubFor = (locale: Locale, kind: HubKind) => pick(hubs[kind], sideOf(locale)) as Hub;
