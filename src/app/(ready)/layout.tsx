import { getLocale } from "next-intl/server";
import { RootShell } from "@/components/root-shell";
import "../globals.css";

export const metadata = { title: "Tarazu", robots: { index: false } };

/** Its own root layout, so that visit counting is left behind when the shop opens. */
export default async function Layout({ children }: LayoutProps<"/">) {
  return (
    <RootShell locale={await getLocale()} areas={["Account", "Common", "Nav", "Settings", "Trust"]}>
      {children}
    </RootShell>
  );
}
