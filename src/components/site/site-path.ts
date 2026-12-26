import { useLocale } from "next-intl";
import { urduPath } from "@/lib/public-pages";

/** Public addresses in each language. English is at the root, Urdu under /ur. */
export function useSitePath() {
  const locale = useLocale();
  return (path: string) => (locale === "ur" ? urduPath(path) : path);
}
