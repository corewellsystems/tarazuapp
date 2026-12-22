import { pageContext } from "@/server/page";
import { AskScreen } from "./ask-screen";

export default async function AskPage() {
  await pageContext();
  return <AskScreen />;
}
