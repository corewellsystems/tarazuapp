import { describe, expect, test } from "vitest";
import { reminderMessages } from "../reminder-messages";
import { storeItems } from "../store-items";
import { hubFor, readNext, topicFor, topicKeys, topicsOf, type Topic } from ".";
import { romanPages } from "./roman";

/** Every text on a page, however deep, without addresses and the names our code uses. */
function textsOf(value: unknown): string[] {
  if (typeof value === "string") return value.startsWith("/") ? [] : [value];
  return value && typeof value === "object" ? Object.values(value).flatMap(textsOf) : [];
}
const wordsOf = (page: Partial<Topic<string>>) => textsOf({ ...page, kind: "/", picture: "/", tool: "/" });

const urduLetters = /[؀-ۿ]/;
/** Numbers, sums and names that are the same in both languages. */
const sameInBoth = /^([\d\s.,%+−×÷=⁦⁩-]+|tarazuapp\.com|Corewell Systems)$/;

function expectFilled(texts: string[]) {
  for (const text of texts) {
    expect(text.trim()).not.toBe("");
    expect(text, "every {slot} is filled in").not.toMatch(/[{}]/);
  }
}

test.each(topicKeys)("the %s page is complete in both languages", (key) => {
  const [en, ur] = [wordsOf(topicFor("en", key)), wordsOf(topicFor("ur", key))];
  expectFilled([...en, ...ur]);
  for (const text of ur) if (!sameInBoth.test(text)) expect(text).toMatch(urduLetters);
  // Two Urdu words are explained in English.
  for (const text of en) expect(text.replace(/ترازو|کریانہ/g, "")).not.toMatch(urduLetters);
});

test.each(Object.entries(romanPages))("the %s page is all in English letters", (_, page) => {
  expectFilled(wordsOf(page));
  for (const text of wordsOf(page)) expect(text).not.toMatch(urduLetters);
});

test("every row of a table has a cell for each column", () => {
  const pages = [...topicKeys.map((key) => topicFor("ur", key)), ...Object.values(romanPages)];
  for (const { table } of pages.flatMap((page) => page.parts)) for (const row of table ?? []) expect(row).toHaveLength(table![0]!.length);
});

test("search engines cut off long titles and descriptions", () => {
  const hubs = [hubFor("en", "tool"), hubFor("en", "guide")];
  for (const { title, description } of [...topicKeys.map((key) => topicFor("en", key)), ...Object.values(romanPages), ...hubs]) {
    expect(title.length, title).toBeLessThanOrEqual(65);
    expect(description.length, description).toBeLessThanOrEqual(200);
  }
});

test("other pages lead to every page about Tarazu, every tool and every guide", () => {
  const ledTo = new Set(topicKeys.flatMap(readNext));
  for (const kind of ["product", "tool", "guide"] as const) for (const key of topicsOf(kind)) expect(ledTo, key).toContain(key);
  for (const key of topicKeys) expect(readNext(key)).not.toContain(key);
});

describe("lists", () => {
  test("a reminder has the same blanks in all three writings", () => {
    const blanks = (text: string) => (text.match(/\[\w+\]/g) ?? []).sort();
    for (const { text } of reminderMessages) {
      expect(blanks(text.ur)).toEqual(blanks(text.en));
      expect(blanks(text.roman)).toEqual(blanks(text.en));
      expect(text.ur).toMatch(urduLetters);
      expect(text.roman).not.toMatch(urduLetters);
    }
  });

  test("no store item is listed twice", () => {
    const names = storeItems.flatMap((group) => group.items.map(([english]) => english));
    expect(new Set(names).size).toBe(names.length);
  });
});
