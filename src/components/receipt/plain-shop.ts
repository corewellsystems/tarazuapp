import type { Business } from "@/server/auth/context";

/** A shop for a receipt that is not saved anywhere: a sample, or a bill from the free bill maker. */
export const plainShop = (shop: Pick<Business, "name" | "phone" | "receiptLanguage" | "receiptSize"> & Partial<Business>): Business => ({
  id: "",
  code: "",
  nameUr: null,
  kind: "general",
  city: "",
  address: null,
  taxNumber: null,
  allowNegativeStock: true,
  roundTo: 100,
  grouping: "thousand",
  receiptNote: null,
  suspended: false,
  closedAt: null,
  isDemo: false,
  ...shop,
});
