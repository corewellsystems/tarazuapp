import { expect, test } from "vitest";
import { depreciationAfter, monthsBetween, salaryFor } from "./yearly.ts";

const usual = { monthlySalary: 3_000_000, daysInMonth: 30, halfDaysMissed: 0, extra: 0, otherDeduction: 0, advanceRecovered: 0 };

test("salary: Rs 30,000 for a 30-day month is Rs 1,000 a day", () => {
  expect(salaryFor(usual)).toEqual({ absenceDeduction: 0, net: 3_000_000 });
  // One and a half days off, Rs 2,000 overtime, Rs 5,000 of the advance taken back.
  expect(salaryFor({ ...usual, halfDaysMissed: 3, extra: 200_000, advanceRecovered: 500_000 })).toEqual({ absenceDeduction: 150_000, net: 2_550_000 });
});

test("salary: absence can never cost more than the salary, and net pay is never negative", () => {
  expect(salaryFor({ ...usual, halfDaysMissed: 62 }).net).toBe(0);
  expect(() => salaryFor({ ...usual, advanceRecovered: 3_000_001 })).toThrow(RangeError);
});

test("an asset loses the same amount each month, down to its scrap value", () => {
  const fridge = { cost: 12_000_000, scrapValue: 2_000_000, lifeMonths: 60 };
  expect(depreciationAfter(fridge, 0)).toBe(0);
  expect(depreciationAfter(fridge, 12)).toBe(2_000_000);
  expect(depreciationAfter(fridge, 60)).toBe(10_000_000);
  expect(depreciationAfter(fridge, 500)).toBe(10_000_000);
});

test("months are counted from day to day", () => {
  expect(monthsBetween("2026-01-15", "2026-02-14")).toBe(0);
  expect(monthsBetween("2026-01-15", "2026-02-15")).toBe(1);
  expect(monthsBetween("2025-12-01", "2026-12-20")).toBe(12);
  expect(monthsBetween("2026-12-20", "2026-01-01")).toBe(0);
});
