import { pageContext } from "@/server/page";
import { listStaff } from "@/server/services/staff";
import { planDetails } from "@/shared/plans";
import { StaffList } from "./staff-list";

export default async function PeoplePage() {
  const context = await pageContext("staff.manage");
  return <StaffList staff={await listStaff(context)} limit={planDetails[context.plan].users} />;
}
