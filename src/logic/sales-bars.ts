export type SalesDay = { day: string; sales: number };

/** The next round number above the largest day, so the top line is easy to read. */
export function roundTop(paisa: number): number {
  const rupees = Math.max(paisa / 100, 1);
  const size = 10 ** Math.floor(Math.log10(rupees));
  const step = [1, 2, 2.5, 5, 10].find((one) => one * size >= rupees) ?? 10;
  return step * size * 100;
}

/** "Mon", or its Urdu word. */
export const weekday = (day: string, locale: string) =>
  new Intl.DateTimeFormat(locale === "ur" ? "ur-PK" : "en-GB", { weekday: "short", timeZone: "UTC" }).format(new Date(day));
