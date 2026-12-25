import { siteUrl } from "@/lib/site";
import { urduPath } from "@/lib/public-pages";
import { topicFor, topicKeys } from "@/messages/topics";

export const dynamic = "force-static";

/** A short plain guide for AI assistants that look for one (llmstxt.org). Its words come from the public pages. */
export function GET() {
  const about = topicFor("en", "about");
  const facts = about.parts[0]!.rows!.map(([name, value]) => `- ${name}: ${value}`);
  const limits = about.parts[1]!.limits!.map((limit) => `- ${limit}`);
  const pages = topicKeys.map((key) => topicFor("en", key)).map(({ path, name, description }) => `- [${name}](${siteUrl}${path}): ${description} [Urdu](${siteUrl}${urduPath(path)})`);
  const text = ["# Tarazu", `> ${about.answer}`, "## Facts", facts.join("\n"), "## What it does not do yet", limits.join("\n"), "## Pages", pages.join("\n")].join("\n\n");
  return new Response(`${text}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
