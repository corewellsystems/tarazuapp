import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { topicFor, topicKeys } from "@/messages/topics";
import { addressesOf, publicPages } from "./public-pages";
import { pageAt } from "./site";
import { countedPages } from "./visit-tracking";

/** The tools and the guides share one page file each, called [name]. */
const fileOf = (folder: string, address: string) => [address, address.replace(/[^/]+$/, "[name]")].some((path) => existsSync(`src/app/${folder}${path}/page.tsx`));

test.each(publicPages)("$path is a page in every language it names", (page) => {
  const { ur, ...others } = addressesOf(page);
  expect(fileOf("(ur)", ur!)).toBe(true);
  for (const address of Object.values(others)) expect(fileOf("(en)", address), address).toBe(true);
});

test.each(topicKeys)("visits to the %s page are counted only if nobody writes on it", (key) => {
  const { path, tool } = topicFor("en", key);
  for (const address of Object.values(addressesOf(pageAt(path)))) expect(countedPages.includes(address), address).toBe(!tool);
});

test("no address is listed twice", () => {
  const all = publicPages.flatMap((page) => Object.values(addressesOf(page)));
  expect(new Set(all).size).toBe(all.length);
});
