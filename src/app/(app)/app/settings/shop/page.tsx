import { pageContext } from "@/server/page";
import { ShopForm } from "./shop-form";

export default async function ShopSettingsPage() {
  await pageContext("settings.manage");
  return <ShopForm />;
}
