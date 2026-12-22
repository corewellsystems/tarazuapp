import { pageContext } from "@/server/page";
import { planDetails } from "@/shared/plans";
import { BranchList } from "./branch-list";

export default async function BranchesPage() {
  const context = await pageContext("settings.manage");
  return <BranchList branches={context.branches} limit={planDetails[context.plan].branches} />;
}
