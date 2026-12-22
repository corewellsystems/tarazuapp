import { expect, test } from "vitest";
import { messagesFor, type Area } from ".";

const en = messagesFor("en");
const ur = messagesFor("ur");

/** The {names} and <tags> that code fills in. */
const slots = (text: string) => [...new Set(text.match(/\{\w+|<\w+>/g) ?? [])].sort();

test.each(Object.keys(en) as Area[])("%s is complete in both languages", (area) => {
  for (const [key, english] of Object.entries(en[area])) {
    const urdu = (ur[area] as Record<string, string>)[key]!;
    expect(english.trim(), `${area}.${key} in English`).not.toBe("");
    expect(urdu.trim(), `${area}.${key} in Urdu`).not.toBe("");
    expect(slots(urdu), `${area}.${key} uses the same slots`).toEqual(slots(english));
  }
});
