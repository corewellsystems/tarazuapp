/** What a person may do. The server checks these, and the menu reads them too. */
export const permissions = [
  "sales.create",
  "sales.discount",
  "sales.view",
  "sales.return",
  "sales.cancel",
  "items.view",
  "items.edit",
  "stock.adjust",
  "stock.transfer",
  "purchases.manage",
  "parties.view",
  "parties.edit",
  "khata.settle",
  "expenses.manage",
  "reports.view",
  "cost.view",
  "staff.manage",
  "settings.manage",
  "billing.manage",
  "accounts.manage",
  "payroll.manage",
  "distribution.manage",
  "assets.manage",
  "store.manage",
  "activity.view",
] as const;
export type Permission = (typeof permissions)[number];

export const roles = ["owner", "manager", "cashier", "custom"] as const;
export type Role = (typeof roles)[number];

const ownerOnly: Permission[] = ["billing.manage", "staff.manage"];

const rolePermissions: Record<Exclude<Role, "custom">, readonly Permission[]> = {
  owner: permissions,
  manager: permissions.filter((permission) => !ownerOnly.includes(permission)),
  cashier: ["sales.create", "sales.view", "sales.return", "items.view", "parties.view", "khata.settle"],
};

/** Permissions an owner can give in a custom role. */
export const givablePermissions = rolePermissions.manager;

export function permissionsOf(role: Role, custom: Permission[] | null): Permission[] {
  if (role !== "custom") return [...rolePermissions[role]];
  return (custom ?? []).filter((permission) => givablePermissions.includes(permission));
}
