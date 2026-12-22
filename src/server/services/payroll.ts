import "server-only";
import { and, eq, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import { addMonths, daysInMonth, monthOf, today } from "@/shared/dates";
import { salaryFor } from "@/shared/money";
import { allowRead, allowWrite, inBusiness, type Context } from "../auth/context";
import { attendance, attendanceStatuses, employees, payments, payslips, type AttendanceStatus } from "../db/schema";
import { rowsOf, type BusinessDb } from "../db/with-business";
import { AppError } from "../errors";
import { record } from "./audit";
import { day, id, name, note, paisa, phone } from "./inputs";
import { addPayments } from "./payments";
import { openShiftId } from "./register";

const month = day.transform(monthOf);

export const employeeInput = z.object({
  id: id,
  name: name,
  phone: phone.nullable(),
  job: name,
  monthlySalary: paisa,
  joinedOn: day,
  leftOn: day.nullable().default(null),
});

export function saveEmployee(context: Context, input: z.infer<typeof employeeInput>) {
  allowWrite(context, "payroll.manage", "payroll");
  return inBusiness(context, async (tx) => {
    const { id: employeeId, ...values } = input;
    const { rowCount } = await tx.update(employees).set(values).where(eq(employees.id, employeeId));
    if (!rowCount) {
      await tx.insert(employees).values({ ...values, id: employeeId, businessId: context.business.id, branchId: context.branch.id });
    }
    await record(tx, context, rowCount ? "employee.changed" : "employee.added", employeeId, { name: input.name });
    return { id: employeeId };
  });
}

export type EmployeeRow = {
  id: string;
  name: string;
  phone: string | null;
  job: string;
  monthlySalary: number;
  joinedOn: string;
  leftOn: string | null;
  /** Money given in advance and not yet taken back. */
  advance: number;
  days: { day: string; status: AttendanceStatus }[];
  payslip: { id: string; net: number; paid: number } | null;
};

/** Everyone who worked in a month, with their attendance and salary slip. */
export function getPayroll(context: Context, asked: string): Promise<EmployeeRow[]> {
  allowRead(context, "payroll.manage", "payroll");
  const first = monthOf(asked);
  const next = addMonths(first, 1);
  return inBusiness(context, (tx) =>
    rowsOf<EmployeeRow>(
      tx,
      sql`
        select e.id, e.name, e.phone, e.job, e.monthly_salary as "monthlySalary", e.joined_on as "joinedOn", e.left_on as "leftOn",
          coalesce(a.balance, 0) as advance,
          (select coalesce(json_agg(json_build_object('day', d.day, 'status', d.status) order by d.day), '[]')
            from attendance d where d.employee_id = e.id and d.day >= ${first} and d.day < ${next}) as days,
          (select json_build_object('id', p.id, 'net', p.net, 'paid', coalesce((
              select sum(amount) from payments y where y.payslip_id = p.id and y.cancelled_at is null), 0))
            from payslips p where p.employee_id = e.id and p.month = ${first} and p.cancelled_at is null) as payslip
        from employees e left join staff_advances a on a.employee_id = e.id
        where e.branch_id = ${context.branch.id} and e.joined_on < ${next} and (e.left_on is null or e.left_on >= ${first})
        order by e.name`,
    ),
  );
}

export const attendanceInput = z.object({
  day: day.refine((value) => value <= today()),
  people: z.array(z.object({ employeeId: id, status: z.enum(attendanceStatuses) })).min(1).max(200),
});

export function saveAttendance(context: Context, input: z.infer<typeof attendanceInput>) {
  allowWrite(context, "payroll.manage", "payroll");
  return inBusiness(context, async (tx) => {
    await tx
      .insert(attendance)
      .values(input.people.map((person) => ({ ...person, businessId: context.business.id, day: input.day })))
      .onConflictDoUpdate({ target: [attendance.businessId, attendance.employeeId, attendance.day], set: { status: sql`excluded.status` } });
  });
}

export const advanceInput = z.object({
  id: id,
  /** out: given to the worker. in: the worker paid it back in cash. */
  direction: z.enum(["out", "in"]),
  methodId: id,
  amount: paisa.min(1),
  note: note.nullable(),
});

export function giveAdvance(context: Context, employeeId: string, input: z.infer<typeof advanceInput>) {
  allowWrite(context, "payroll.manage", "payroll");
  return inBusiness(context, async (tx) => {
    if (await tx.$count(payments, eq(payments.id, input.id))) return { id: input.id };
    const person = await findEmployee(tx, employeeId);
    await addPayments(tx, context, {
      parts: [{ id: input.id, methodId: input.methodId, amount: input.amount }],
      direction: input.direction,
      kind: "staff_advance",
      paidAt: new Date(),
      shiftId: await openShiftId(tx, context),
      links: { employeeId, note: input.note },
    });
    await record(tx, context, "payment.made", input.id, { kind: "advance", person: person.name, amount: input.amount / 100 });
    return { id: input.id };
  });
}

async function findEmployee(tx: BusinessDb, employeeId: string) {
  const person = await tx.query.employees.findFirst({ where: eq(employees.id, employeeId) });
  if (!person) throw new AppError("not_found", 404);
  return person;
}

const missedHalfDays: Record<AttendanceStatus, number> = { present: 0, leave: 0, half: 1, absent: 2 };

export const payslipInput = z.object({
  id: id,
  month: month,
  extra: paisa.nullable().transform((value) => value ?? 0),
  otherDeduction: paisa.nullable().transform((value) => value ?? 0),
  advanceRecovered: paisa.nullable().transform((value) => value ?? 0),
  note: note.nullable(),
});

/** Makes the salary slip for a month. Absence comes from the attendance, not from typing. */
export function makePayslip(context: Context, employeeId: string, input: z.infer<typeof payslipInput>) {
  allowWrite(context, "payroll.manage", "payroll");
  return inBusiness(context, async (tx) => {
    const person = await findEmployee(tx, employeeId);
    const days = await tx
      .select({ status: attendance.status })
      .from(attendance)
      .where(and(eq(attendance.employeeId, employeeId), sql`${attendance.day} >= ${input.month} and ${attendance.day} < ${addMonths(input.month, 1)}`));
    const halfDaysMissed = days.reduce((sum, one) => sum + missedHalfDays[one.status], 0);

    const [advance] = await rowsOf<{ balance: number }>(tx, sql`select balance from staff_advances where employee_id = ${employeeId}`);
    if (input.advanceRecovered > (advance?.balance ?? 0)) throw new AppError("advance_too_much");

    const { absenceDeduction, net } = workOutSalary({
      monthlySalary: person.monthlySalary,
      daysInMonth: daysInMonth(input.month),
      halfDaysMissed,
      extra: input.extra,
      otherDeduction: input.otherDeduction,
      advanceRecovered: input.advanceRecovered,
    });

    await tx.insert(payslips).values({
      id: input.id,
      businessId: context.business.id,
      employeeId,
      month: input.month,
      basic: person.monthlySalary,
      halfDaysMissed,
      absenceDeduction,
      extra: input.extra,
      otherDeduction: input.otherDeduction,
      advanceRecovered: input.advanceRecovered,
      net,
      note: input.note,
      createdBy: context.user.id,
    });
    await record(tx, context, "payslip.made", input.id, { name: person.name, net: net / 100 });
    return { id: input.id, net };
  });
}

function workOutSalary(input: Parameters<typeof salaryFor>[0]) {
  try {
    return salaryFor(input);
  } catch {
    throw new AppError("deductions_too_much");
  }
}

export const salaryPayment = z.object({ id: id, methodId: id, amount: paisa.min(1) });

export function paySalary(context: Context, payslipId: string, input: z.infer<typeof salaryPayment>) {
  allowWrite(context, "payroll.manage", "payroll");
  return inBusiness(context, async (tx) => {
    if (await tx.$count(payments, eq(payments.id, input.id))) return { id: input.id };
    const slip = await getSlip(tx, payslipId);
    if (slip.cancelledAt) throw new AppError("already_cancelled", 409);
    if (slip.paid + input.amount > slip.net) throw new AppError("salary_too_much");
    await addPayments(tx, context, {
      parts: [input],
      direction: "out",
      kind: "salary",
      paidAt: new Date(),
      shiftId: await openShiftId(tx, context),
      links: { employeeId: slip.employeeId, payslipId },
    });
    await record(tx, context, "payment.made", input.id, { kind: "salary", person: slip.name, amount: input.amount / 100 });
    return { id: input.id };
  });
}

export type Payslip = {
  id: string;
  employeeId: string;
  name: string;
  job: string;
  month: string;
  basic: number;
  halfDaysMissed: number;
  absenceDeduction: number;
  extra: number;
  otherDeduction: number;
  advanceRecovered: number;
  net: number;
  paid: number;
  note: string | null;
  cancelledAt: string | null;
};

async function getSlip(tx: BusinessDb, payslipId: string): Promise<Payslip> {
  const [slip] = await rowsOf<Payslip>(
    tx,
    sql`
      select p.id, p.employee_id as "employeeId", e.name, e.job, p.month, p.basic, p.half_days_missed as "halfDaysMissed",
        p.absence_deduction as "absenceDeduction", p.extra, p.other_deduction as "otherDeduction", p.advance_recovered as "advanceRecovered",
        p.net, p.note, p.cancelled_at as "cancelledAt",
        coalesce((select sum(amount) from payments y where y.payslip_id = p.id and y.cancelled_at is null), 0)::bigint as paid
      from payslips p join employees e on e.id = p.employee_id where p.id = ${payslipId}`,
  );
  if (!slip) throw new AppError("not_found", 404);
  return slip;
}

export function getPayslip(context: Context, payslipId: string): Promise<Payslip> {
  allowRead(context, "payroll.manage", "payroll");
  return inBusiness(context, (tx) => getSlip(tx, payslipId));
}

export function cancelPayslip(context: Context, payslipId: string, reason: string | null) {
  allowWrite(context, "payroll.manage", "payroll");
  return inBusiness(context, async (tx) => {
    const slip = await getSlip(tx, payslipId);
    if (slip.paid > 0) throw new AppError("salary_already_paid", 409);
    const { rowCount } = await tx
      .update(payslips)
      .set({ cancelledAt: new Date(), cancelledBy: context.user.id, cancelReason: reason })
      .where(and(eq(payslips.id, payslipId), isNull(payslips.cancelledAt)));
    if (!rowCount) throw new AppError("already_cancelled", 409);
    await record(tx, context, "payslip.cancelled", payslipId, { name: slip.name });
  });
}
