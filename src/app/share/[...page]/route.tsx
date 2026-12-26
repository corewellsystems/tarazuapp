import { sharePicture } from "@/lib/share-picture";
import { addressIn } from "@/lib/site";
import { hubFor, topicFor, topicKeys } from "@/messages/topics";
import { romanPages } from "@/messages/topics/roman";

export const dynamic = "force-static";
export const dynamicParams = false;

/** The big line of every page that has its own picture, by the page's address. */
const headlines = new Map<string, string>([
  ...[...topicKeys.map((key) => topicFor("en", key)), hubFor("en", "tool"), hubFor("en", "guide")].map(({ path, headline }) => [path, headline] as const),
  ...Object.values(romanPages).map(({ path, headline }) => [addressIn("roman", path), headline] as const),
]);

export const generateStaticParams = () => [...headlines.keys()].map((address) => ({ page: address.slice(1).split("/") }));

/** The share picture of one page: /share/ and then the page's own address. */
export async function GET(_: Request, { params }: RouteContext<"/share/[...page]">) {
  const { page } = await params;
  return sharePicture(headlines.get(`/${page.join("/")}`)!);
}
