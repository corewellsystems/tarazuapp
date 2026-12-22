import { redirect } from "next/navigation";
import { can } from "@/server/auth/context";
import { pageContext } from "@/server/page";

export default async function SettingsPage() {
  const context = await pageContext();
  redirect(can(context, "settings.manage") ? "/app/settings/shop" : "/app/settings/account");
}
