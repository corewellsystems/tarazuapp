/** Facts for search engines, from src/lib/search-data.ts. A reader does not see them. */
export function StructuredData({ data }: { data: object[] }) {
  // "<" is escaped so that no text can end the script early.
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": data }).replaceAll("<", "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
