import { getLocale } from "next-intl/server";
import { RootShell } from "@/components/root-shell";
import "../globals.css";

/** A shop's own online store. It is separate from Tarazu's site, and shows the shop's name and colour. */
export default async function Layout({ children }: LayoutProps<"/">) {
  return (
    <RootShell locale={await getLocale()} areas={["Common", "Errors", "Items", "Shopfront"]}>
      {children}
    </RootShell>
  );
}
