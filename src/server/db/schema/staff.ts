import { date, index, integer, pgTable, primaryKey, text, unique, uuid } from "drizzle-orm/pg-core";
import { branches, memberships } from "./business.ts";
import { cancellable, link, onlyOwnBusiness, owned, ownedBy, paisa } from "./columns.ts";

/** Someone who works in the shop. They may or may not have a login. */
export const employees = pgTable(
  "employees",
  {
    ...owned,
    branchId: uuid("branch_id").notNull(),
    membershipId: uuid("membership_id"),
    name: text("name").notNull(),
    phone: text("phone"),
    job: text("job").notNull(),
    monthlySalary: paisa("monthly_salary").notNull(),
    joinedOn: date("joined_on").notNull(),
    leftOn: date("left_on"),
  },
  (table) => [
    ...ownedBy(table),
    link("employees_branch", table.businessId, table.branchId, branches),
    link("employees_membership", table.businessId, table.membershipId, memberships),
  ],
);

export const attendanceStatuses = ["present", "half", "absent", "leave"] as const;
export type AttendanceStatus = (typeof attendanceStatuses)[number];

export const attendance = pgTable(
  "attendance",
  {
    businessId: uuid("business_id").notNull(),
    employeeId: uuid("employee_id").notNull(),
    day: date("day").notNull(),
    status: text("status").$type<AttendanceStatus>().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.businessId, table.employeeId, table.day] }),
    onlyOwnBusiness(table.businessId),
    link("attendance_employee", table.businessId, table.employeeId, employees),
  ],
);

export const payslips = pgTable(
  "payslips",
  {
    ...owned,
    ...cancellable,
    employeeId: uuid("employee_id").notNull(),
    /** The first day of the month. */
    month: date("month").notNull(),
    basic: paisa("basic").notNull(),
    /** Half days missed. Two is one full day. */
    halfDaysMissed: integer("half_days_missed").notNull(),
    absenceDeduction: paisa("absence_deduction").notNull(),
    extra: paisa("extra").notNull(),
    otherDeduction: paisa("other_deduction").notNull(),
    advanceRecovered: paisa("advance_recovered").notNull(),
    net: paisa("net").notNull(),
    note: text("note"),
  },
  (table) => [
    ...ownedBy(table),
    link("payslips_employee", table.businessId, table.employeeId, employees),
    index("payslips_month").on(table.businessId, table.month),
    unique("payslips_once").on(table.businessId, table.employeeId, table.month, table.cancelledAt).nullsNotDistinct(),
  ],
);
