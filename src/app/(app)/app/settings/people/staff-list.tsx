"use client";

import { useTranslations } from "next-intl";
import { useShop } from "@/components/app/shop";
import { LinkButton } from "@/components/ui/button";
import { Badge, Panel } from "@/components/ui/layout";
import { RecordDialog } from "@/components/ui/record-form";
import type { FieldSpec } from "@/logic/record-fields";
import type { permissions as permissionTexts } from "@/messages/permissions";
import { givablePermissions, type Permission, type Role } from "@/shared/permissions";

type StaffMember = {
  id: string;
  name: string;
  username: string | null;
  email: string;
  role: Role;
  permissions: Permission[] | null;
  branchIds: string[] | null;
  active: boolean;
};

export function StaffList({ staff, limit }: { staff: StaffMember[]; limit: number }) {
  const t = useTranslations("Settings");
  const tAccount = useTranslations("Account");
  const tCommon = useTranslations("Common");
  const tPermission = useTranslations("Permissions");
  const { business, branches, has } = useShop();

  const used = staff.filter((person) => person.active).length;
  const givableRoles = (["manager", "cashier", "custom"] as const).filter((role) => role !== "custom" || has("custom_roles"));

  const nameField: FieldSpec = { name: "name", label: t("personName"), required: true };
  const accessFields: FieldSpec[] = [
    {
      name: "role",
      label: t("role"),
      kind: "select",
      required: true,
      options: givableRoles.map((role) => ({ value: role, label: `${t(`role_${role}`)}: ${t(`roleText_${role}`)}` })),
    },
    {
      name: "permissions",
      label: t("role_custom"),
      kind: "checks",
      required: true,
      showIf: (values) => values.role === "custom",
      options: givablePermissions.map((permission) => ({
        value: permission,
        label: tPermission(permission.replace(".", "_") as keyof typeof permissionTexts),
      })),
    },
    ...(branches.length > 1
      ? [{ name: "branchIds", label: t("worksIn"), kind: "checks" as const, required: true, options: branches.map((b) => ({ value: b.id, label: b.name })) }]
      : []),
  ];
  const passwordField: FieldSpec = {
    name: "password",
    label: tAccount("password"),
    hint: tAccount("passwordHint"),
    kind: "password",
    required: true,
  };

  /** Every branch ticked is saved as "all", so new branches are included too. */
  const toBody = (values: Record<string, unknown>) => {
    const picked = values.branchIds as string[] | undefined;
    return { ...values, branchIds: !picked || picked.length === branches.length ? null : picked };
  };
  const everyBranch = branches.map((branch) => branch.id);

  const addButton =
    used < limit ? (
      <RecordDialog
        title={t("addPerson")}
        button={t("addPerson")}
        buttonProps={{ size: "small" }}
        path="/api/v1/staff"
        initial={{ role: "cashier", branchIds: everyBranch }}
        toBody={toBody}
        fields={[
          nameField,
          { name: "username", label: t("username"), hint: t("usernameHint", { example: `ali.${business.code}` }), kind: "code", required: true },
          passwordField,
          ...accessFields,
        ]}
      />
    ) : (
      <LinkButton size="small" href="/app/settings/plan">
        {tCommon("upgrade")}
      </LinkButton>
    );

  return (
    <Panel title={t("people")} action={addButton}>
      <p className="px-5 pt-3 text-sm text-soft">{limit === 1 ? t("basicPeople") : t("personUse", { used, limit })}</p>
      <ul className="divide-y divide-line">
        {staff.map((person) => (
          <li key={person.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4">
            <div className="min-w-48 flex-1">
              <p className="flex flex-wrap items-center gap-2 font-semibold">
                {person.name} <Badge>{t(`role_${person.role}`)}</Badge>
                {!person.active && <Badge tone="bad">{tCommon("inactive")}</Badge>}
              </p>
              <p dir="ltr" className="text-sm text-soft rtl:text-end">
                {person.username ?? person.email}
              </p>
            </div>
            {person.role !== "owner" && (
              <>
                <RecordDialog
                  title={t("setPassword")}
                  button={t("setPassword")}
                  buttonProps={{ size: "small" }}
                  path={`/api/v1/staff/${person.id}/password`}
                  fields={[passwordField]}
                />
                <RecordDialog
                  title={person.name}
                  button={tCommon("edit")}
                  buttonProps={{ size: "small" }}
                  method="PATCH"
                  path={`/api/v1/staff/${person.id}`}
                  initial={{ ...person, branchIds: person.branchIds ?? everyBranch }}
                  toBody={toBody}
                  fields={[nameField, ...accessFields, { name: "active", label: t("turnOn"), kind: "toggle" }]}
                />
              </>
            )}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
