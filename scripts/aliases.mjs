/**
 * Lets Node run the app's own TypeScript files from a script. It understands
 * "@/…", imports without an ending, and packages that expect Next.js.
 */
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

const source = new URL("../src/", import.meta.url);
const nothing = new URL("../tests/empty.ts", import.meta.url).href;

/** "./audit" is audit.ts, or audit/index.ts. */
function findFile(url) {
  for (const ending of ["", ".ts", "/index.ts"]) {
    const file = new URL(url.href + ending);
    if (/\.\w+$/.test(file.pathname) && existsSync(fileURLToPath(file))) return file.href;
  }
  return null;
}

registerHooks({
  resolve(name, context, next) {
    if (name === "server-only") return { url: nothing, shortCircuit: true };
    if (/^next\/\w+$/.test(name)) return next(`${name}.js`, context);
    const isOurs = name.startsWith("@/") || (name.startsWith(".") && !context.parentURL?.includes("node_modules"));
    const file = isOurs && findFile(name.startsWith("@/") ? new URL(name.slice(2), source) : new URL(name, context.parentURL));
    return file ? { url: file, shortCircuit: true } : next(name, context);
  },
});
