import { beforeEach, describe, expect, test } from "vitest";
import type { ApiResult } from "@/lib/api";
import { billSender, type WaitingBill } from "./waiting-bills";

const bill = (id: string, businessId = "shop"): WaitingBill => ({ id, businessId, branchId: "branch", counterId: "counter", offlineCode: `A-${id}`, grandTotal: 100, input: { id } as WaitingBill["input"] });

let kept: Map<string, WaitingBill>;
let isOnline: boolean;
let sent: { id: string; offlineCode: string | null; branch: string }[];
let answer: (id: string) => ApiResult<{ id: string; serial?: number }>;

const sender = billSender({
  keep: async (one) => void kept.set(one.id, one),
  forget: async (id) => void kept.delete(id),
  waiting: async () => [...kept.values()],
  isOnline: () => isOnline,
  post: async (_, body, headers) => {
    const { id, offlineCode } = body as { id: string; offlineCode: string | null };
    sent.push({ id, offlineCode, branch: headers["x-branch"]! });
    return answer(id);
  },
});

beforeEach(() => {
  kept = new Map();
  sent = [];
  isOnline = true;
  answer = (id) => ({ data: { id, serial: 7 } });
});

describe("sending a bill", () => {
  test("goes straight to the server when there is internet", async () => {
    expect(await sender.send(bill("1"))).toEqual({ saved: { id: "1", serial: 7 } });
    expect(sent).toEqual([{ id: "1", offlineCode: null, branch: "branch" }]);
    expect(kept.size).toBe(0);
  });

  test("waits on the device when there is none, or when it is lost on the way", async () => {
    isOnline = false;
    expect(await sender.send(bill("1"))).toEqual({ waiting: true });
    isOnline = true;
    answer = () => ({ error: { code: "offline" } });
    expect(await sender.send(bill("2"))).toEqual({ waiting: true });
    expect([...kept.keys()]).toEqual(["1", "2"]);
  });

  test("does not keep a bill that the server refused", async () => {
    answer = () => ({ error: { code: "stock_low" } });
    expect(await sender.send(bill("1"))).toEqual({ error: { code: "stock_low" } });
    expect(kept.size).toBe(0);
  });
});

describe("sending the waiting bills", () => {
  beforeEach(() => {
    for (const one of [bill("1"), bill("other", "another-shop"), bill("2"), bill("3")]) kept.set(one.id, one);
  });

  test("sends them in order, with their offline number, and only this shop's", async () => {
    expect(await sender.sendWaiting("shop")).toBe(3);
    expect(sent.map((one) => [one.id, one.offlineCode])).toEqual([
      ["1", "A-1"],
      ["2", "A-2"],
      ["3", "A-3"],
    ]);
    expect([...kept.keys()]).toEqual(["other"]);
  });

  test.each(["offline", "sign_in", "plan_ended", "shop_closed", "app_locked", "unexpected"])("stops and keeps every bill when the answer is %s", async (code) => {
    answer = (id) => (id === "2" ? { error: { code } } : { data: { id } });
    expect(await sender.sendWaiting("shop")).toBe(1);
    expect([...kept.keys()]).toEqual(["other", "2", "3"]);
    expect(kept.get("2")!.problem).toBeUndefined();
  });

  test("marks a refused bill, keeps it, and goes on with the next", async () => {
    answer = (id) => (id === "2" ? { error: { code: "item_missing" } } : { data: { id } });
    expect(await sender.sendWaiting("shop")).toBe(2);
    expect(kept.get("2")!.problem).toBe("item_missing");
  });
});
