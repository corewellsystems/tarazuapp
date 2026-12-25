import { expect, test } from "vitest";
import { topicFor, topicKeys } from ".";

/** Every text on a page, however deep. */
function textsOf(value: unknown): string[] {
  if (typeof value === "string") return [value];
  return value && typeof value === "object" ? Object.values(value).flatMap(textsOf) : [];
}

test.each(topicKeys)("the %s page is complete in both languages", (key) => {
  const [en, ur] = [topicFor("en", key), topicFor("ur", key)];
  for (const text of [...textsOf(en), ...textsOf(ur)]) {
    expect(text.trim()).not.toBe("");
    expect(text, "every {slot} is filled in").not.toMatch(/[{}]/);
  }
  for (const text of textsOf({ ...ur, path: "", picture: "" })) if (!/^(tarazuapp\.com|Corewell Systems)?$/.test(text)) expect(text).toMatch(/[؀-ۿ]/);
  for (const text of textsOf(en)) if (!text.includes("ترازو")) expect(text).not.toMatch(/[؀-ۿ]/);
});

test("search engines cut off long titles and descriptions", () => {
  for (const key of topicKeys) {
    const { title, description } = topicFor("en", key);
    expect(title.length, title).toBeLessThanOrEqual(65);
    expect(description.length, description).toBeLessThanOrEqual(200);
  }
});
