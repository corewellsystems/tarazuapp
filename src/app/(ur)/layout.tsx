import { setRequestLocale } from "next-intl/server";
import { RootShell } from "@/components/root-shell";
import { VisitTracking } from "@/components/site/visit-tracking";
import "../globals.css";

export default function Layout({ children }: LayoutProps<"/">) {
  setRequestLocale("ur");
  return (
    <RootShell locale="ur" areas={["Bill", "Common", "Home", "Nav", "Settings", "Trust"]}>
      {children}
      <VisitTracking />
    </RootShell>
  );
}
