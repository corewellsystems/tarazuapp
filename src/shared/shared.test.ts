import { describe, expect, test } from "vitest";
import { checkDigit, isEan13, makeBarcode } from "./barcode.ts";
import { addDays, addMonths, dayOf, daysInMonth, monthOf, startOf, writeDate, writeTime } from "./dates.ts";
import { isOlder } from "./mobile-app.ts";
import { givablePermissions, permissions, permissionsOf } from "./permissions.ts";
import { features, planDetails, planFor, planHas, plans } from "./plans.ts";

describe("dates are Pakistan days", () => {
  test("just after midnight in Karachi is already the next day", () => {
    expect(dayOf(new Date("2026-12-19T18:59:59Z"))).toBe("2026-12-19");
    expect(dayOf(new Date("2026-12-19T19:00:00Z"))).toBe("2026-12-20");
    expect(startOf("2026-12-20").toISOString()).toBe("2026-12-19T19:00:00.000Z");
  });
  test("written dates and times keep their order in both languages", () => {
    const evening = new Date("2026-12-21T13:22:00Z");
    expect(writeDate(evening, "en")).toBe("21 Dec 2026");
    expect(writeDate(evening, "ur")).toContain("21 دسمبر");
    expect(writeTime(evening, "en")).toMatch(/^\u20666:22\spm\u2069$/i);
    expect(writeTime(evening, "ur")).toMatch(/^\u20666:22\sPM\u2069$/i);
  });
  test("months and leap years", () => {
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addMonths("2026-12-31", 1)).toBe("2027-01-01");
    expect(monthOf("2026-12-19")).toBe("2026-12-01");
    expect([daysInMonth("2026-02-01"), daysInMonth("2028-02-01"), daysInMonth("2026-12-01")]).toEqual([28, 29, 31]);
  });
});

describe("barcodes", () => {
  test("a real product code is right, and one wrong digit is noticed", () => {
    expect(checkDigit("400638133393")).toBe("1");
    expect(isEan13("4006381333931")).toBe(true);
    expect(isEan13("4006381333932")).toBe(false);
  });
  test("codes we make are valid and start with 2", () => {
    for (let i = 0; i < 200; i += 1) expect(makeBarcode()).toSatisfy((code: string) => isEan13(code) && code[0] === "2");
  });
});

describe("plans", () => {
  test("limits that were agreed", () => {
    expect(plans.map((plan) => [planDetails[plan].users, planDetails[plan].branches])).toEqual([[1, 1], [2, 2], [10, 5]]);
  });
  test("a bigger plan never has less", () => {
    for (const feature of planDetails.mid.features) expect(planHas("pro", feature)).toBe(true);
    for (const feature of features) expect(planHas("pro", feature)).toBe(true);
    expect([planFor("transfers"), planFor("accounts")]).toEqual(["mid", "pro"]);
  });
  test("a year costs ten months", () => {
    for (const plan of plans) expect(planDetails[plan].yearlyPrice).toBe(planDetails[plan].monthlyPrice * 10);
  });
});

describe("permissions", () => {
  test("the owner can do everything, and a cashier never sees cost", () => {
    expect(permissionsOf("owner", null)).toEqual([...permissions]);
    for (const hidden of ["cost.view", "reports.view", "sales.discount", "sales.cancel"] as const) {
      expect(permissionsOf("cashier", null)).not.toContain(hidden);
    }
  });
  test("a custom role can never get the owner's own powers", () => {
    expect(givablePermissions).not.toContain("billing.manage");
    expect(permissionsOf("custom", ["staff.manage", "billing.manage", "sales.create"])).toEqual(["sales.create"]);
  });
});

describe("the mobile app's version", () => {
  test("compares numbers, not letters", () => {
    expect(isOlder("1.9.0", "1.10.0")).toBe(true);
    expect(isOlder("2.0.0", "1.10.0")).toBe(false);
    expect(isOlder("1.2.3", "1.2.3")).toBe(false);
    expect(isOlder("1.2", "1.2.1")).toBe(true);
  });
});
