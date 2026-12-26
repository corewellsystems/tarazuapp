import { siteUrl } from "@/lib/site";
import { urduPath } from "@/lib/public-pages";
import { hubFor, topicFor, topicsOf, type Topic } from "@/messages/topics";

export const dynamic = "force-static";

const linksTo = (kind: Topic["kind"]) =>
  topicsOf(kind)
    .map((key) => topicFor("en", key))
    .map(({ path, name, description }) => `- [${name}](${siteUrl}${path}): ${description} [Urdu](${siteUrl}${urduPath(path)})`)
    .join("\n");

/** A short plain guide for AI assistants that look for one (llmstxt.org). Its words come from the public pages. */
export function GET() {
  const { answer, parts } = topicFor("en", "about");
  const facts = parts[0]!.rows!.map(([name, value]) => `- ${name}: ${value}`);
  const limits = parts.find((part) => part.limits)!.limits!.map((limit) => `- ${limit}`);
  const text = [
    "# Tarazu",
    `> ${answer}`,
    "## Facts",
    facts.join("\n"),
    "## What it does not do yet",
    limits.join("\n"),
    "## About Tarazu",
    linksTo("company"),
    linksTo("product"),
    `## ${hubFor("en", "tool").headline}`,
    linksTo("tool"),
    `## ${hubFor("en", "guide").headline}`,
    linksTo("guide"),
  ].join("\n\n");
  return new Response(`${text}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
