import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { publicPages, urduPath } from "./public-pages";

test.each(publicPages)("$path is a page in both languages", ({ path }) => {
  expect(existsSync(`src/app/(en)${path}/page.tsx`)).toBe(true);
  expect(existsSync(`src/app/(ur)${urduPath(path)}/page.tsx`)).toBe(true);
});
