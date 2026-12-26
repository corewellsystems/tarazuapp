/**
 * Tells Bing and the other search engines of indexnow.org which public pages are
 * new or changed. Google does not take part: it reads the site map by itself.
 *
 * Run it after a change to the public pages is live: pnpm tell-search
 */
import { addressesOf, publicPages } from "../src/lib/public-pages.ts";

const host = "tarazuapp.com";
/** Not a secret. The same key stands in public/, which proves that the site is ours. */
const key = "b00ef22ccfad037a671778731a7d36c5";

const urlList = publicPages.flatMap((page) => Object.values(addressesOf(page))).map((path) => `https://${host}${path}`);
const answer = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList }),
});
console.log(answer.ok ? `Told about ${urlList.length} pages.` : `Refused: ${answer.status} ${await answer.text()}`);
if (!answer.ok) process.exit(1);
