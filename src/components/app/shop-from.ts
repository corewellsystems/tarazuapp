import type { Business, Context } from "@/server/auth/context";
import type { Permission } from "@/shared/permissions";
import type { Plan } from "@/shared/plans";

export type Shop = {
  business: Business;
  branch: { id: string; name: string; address: string | null; phone: string | null };
  branches: { id: string; name: string }[];
  counter: { id: string; code: string };
  userName: string;
  permissions: Permission[];
  plan: Plan;
  isReadOnly: boolean;
};

/** The part of the server's context that screens need. */
export function shopFrom(context: Context): Shop {
  return {
    business: context.business,
    branch: context.branch,
    branches: context.branches.map(({ id, name }) => ({ id, name })),
    counter: context.counter,
    userName: context.user.name,
    permissions: context.permissions,
    plan: context.plan,
    isReadOnly: context.isReadOnly,
  };
}
