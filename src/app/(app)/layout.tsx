import { getLocale } from "next-intl/server";
import { RootShell } from "@/components/root-shell";
import "../globals.css";

export const metadata = { title: "Tarazu", robots: { index: false } };

export default async function Layout({ children }: LayoutProps<"/">) {
  return <RootShell locale={await getLocale()}>{children}</RootShell>;
}
