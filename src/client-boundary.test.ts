import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { expect, test } from "vitest";

/**
 * A page runs on the server. It may show a component from a "use client" file,
 * but calling a plain function from one breaks the page when it opens. Neither
 * TypeScript nor the build notices, so this test does.
 */
const source = resolve(import.meta.dirname);
const startingPoints = /(page|layout|route|not-found|robots|sitemap|manifest|opengraph-image|apple-icon)\.tsx?$/;

const files = readdirSync(source, { recursive: true, encoding: "utf8" })
  .filter((name) => /\.tsx?$/.test(name) && !name.endsWith(".test.ts"))
  .map((name) => join(source, name));
const textOf = new Map(files.map((file) => [file, readFileSync(file, "utf8")]));
const isClient = (file: string) => /^\s*"use client"/.test(textOf.get(file)!);

function findFile(from: string, name: string): string | undefined {
  if (!/^(@\/|\.)/.test(name)) return undefined;
  const base = name.startsWith("@/") ? join(source, name.slice(2)) : resolve(dirname(from), name);
  return [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts")].find((file) => textOf.has(file) && existsSync(file));
}

/** What a file imports from our own files, without types. */
function importsOf(file: string) {
  const found = textOf.get(file)!.matchAll(/import\s+(?!type\s)([^;]*?)\s+from\s+"([^"]+)"/g);
  return [...found].flatMap(([, what, from]) => {
    const target = findFile(file, from!);
    const names = (what!.match(/\{([^}]*)\}/)?.[1] ?? "").split(",").map((name) => name.trim());
    return target ? [{ target, names: names.filter((name) => name && !name.startsWith("type ")) }] : [];
  });
}

test("server files call no plain function from a browser file", () => {
  const onServer = new Set<string>();
  const follow = (file: string) => {
    if (onServer.has(file) || isClient(file)) return;
    onServer.add(file);
    importsOf(file).forEach(({ target }) => follow(target));
  };
  files.filter((file) => startingPoints.test(file)).forEach(follow);
  expect(onServer.size).toBeGreaterThan(100);

  const isComponent = (name: string) => /^[A-Z][a-z]/.test(name);
  const mistakes = [...onServer].flatMap((file) =>
    importsOf(file)
      .filter(({ target }) => isClient(target))
      .flatMap(({ target, names }) => names.filter((name) => !isComponent(name)).map((name) => `${file} uses ${name} from ${target}`)),
  );
  expect(mistakes).toEqual([]);
});
