/**
 * Makes src/generated/receipt-css.ts: the website's styles, but only those the
 * receipt uses. Run it after a change to the receipt: pnpm receipt-css
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");
const fromSite = createRequire(path.join(root, "package.json"));
const fromTailwind = createRequire(fromSite.resolve("@tailwindcss/postcss"));
const { compile } = fromTailwind("@tailwindcss/node");
const { transform } = createRequire(fromTailwind.resolve("@tailwindcss/node"))("lightningcss");
const postcss = fromTailwind("postcss");

const styles = path.join(root, "src/app/globals.css");
const receipt = readFileSync(path.join(root, "src/components/receipt/receipt.tsx"), "utf8");

const compiler = await compile(readFileSync(styles, "utf8"), { base: path.dirname(styles), onDependency() {} });
const sheet = postcss.parse(compiler.build(receipt.split(/[\s"'`{}$]+/)));
// Older phones do not know layers, and would drop everything inside them.
sheet.walkAtRules("layer", (layer) => void (layer.nodes ? layer.replaceWith(layer.nodes) : layer.remove()));
const { code } = transform({ filename: "receipt.css", code: Buffer.from(sheet.toString()), minify: true, targets: { chrome: 80 << 16 } });

writeFileSync(
  path.resolve(import.meta.dirname, "../src/generated/receipt-css.ts"),
  `/** Made by scripts/receipt-css.mjs from the website's styles. Do not edit. */\nexport const receiptCss = ${JSON.stringify(code.toString())};\n`,
);
