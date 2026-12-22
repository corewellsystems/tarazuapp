export const shopKinds = [
  "general",
  "kiryana",
  "cosmetics",
  "garments",
  "electronics",
  "mobile",
  "hardware",
  "distributor",
  "other",
] as const;
export type ShopKind = (typeof shopKinds)[number];
