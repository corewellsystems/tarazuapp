export const methodKinds = ["cash", "bank", "wallet", "card"] as const;
export type MethodKind = (typeof methodKinds)[number];

/** Why money moved. */
export const paymentKinds = [
  "sale",
  "sale_return",
  "purchase",
  "purchase_return",
  "khata",
  "expense",
  "income",
  "salary",
  "staff_advance",
  "asset",
  "owner",
  "transfer",
  /** A hand-written entry in the full accounts. */
  "journal",
] as const;
export type PaymentKind = (typeof paymentKinds)[number];

export const accountTypes = ["asset", "liability", "equity", "income", "expense"] as const;
export type AccountType = (typeof accountTypes)[number];
