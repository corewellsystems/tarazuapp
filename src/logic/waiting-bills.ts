import type { ApiError, ApiResult } from "@/lib/api";
import type { SaleInput } from "@/server/services/sales";

/**
 * Bills go straight to the server. Without internet they wait on the device and
 * are sent, in order, when it is back. Each bill keeps its ID, so one that was
 * already received is never saved twice. The website and the mobile app both
 * follow these rules. Only where they keep the bills is different.
 */

/** A bill waiting on this device for the internet. */
export type WaitingBill = {
  id: string;
  businessId: string;
  branchId: string;
  counterId: string;
  offlineCode: string;
  grandTotal: number;
  input: SaleInput;
  /** Set when the server refused it, so a person can look at it. */
  problem?: string;
};

type SavedBill = { id: string; serial?: number };
export type SendResult = { saved: SavedBill } | { waiting: true } | { error: ApiError };

type Device = {
  keep: (bill: WaitingBill) => Promise<void>;
  forget: (id: string) => Promise<void>;
  /** Oldest first. */
  waiting: () => Promise<WaitingBill[]>;
  isOnline: () => boolean;
  post: (path: string, body: unknown, headers: Record<string, string>) => Promise<ApiResult<SavedBill>>;
};

// A login or plan that ended is not the bill's fault, so the bill keeps waiting.
const tryAgainLater = ["offline", "sign_in", "unexpected", "plan_ended", "suspended", "seat_locked", "shop_closed", "app_locked"];

export function billSender(device: Device) {
  /** Sent to the branch and counter it was made on, even if this device has moved since. */
  const post = (bill: WaitingBill, offlineCode: string | null) =>
    device.post("/api/v1/sales", { ...bill.input, offlineCode }, { "x-branch": bill.branchId, "x-counter": bill.counterId });

  return {
    async send(bill: WaitingBill): Promise<SendResult> {
      const result = device.isOnline() ? await post(bill, null) : { error: { code: "offline" } };
      if (!result.error) return { saved: result.data! };
      if (result.error.code !== "offline") return { error: result.error };
      await device.keep(bill);
      return { waiting: true };
    },

    /** Sends one shop's waiting bills, and says how many went. Never run it twice at once. */
    async sendWaiting(businessId: string): Promise<number> {
      let sent = 0;
      if (!device.isOnline()) return sent;
      for (const bill of await device.waiting()) {
        if (bill.businessId !== businessId) continue;
        const { error } = await post(bill, bill.offlineCode);
        if (!error) {
          await device.forget(bill.id);
          sent += 1;
        } else if (tryAgainLater.includes(error.code)) break;
        else await device.keep({ ...bill, problem: error.code });
      }
      return sent;
    },
  };
}
