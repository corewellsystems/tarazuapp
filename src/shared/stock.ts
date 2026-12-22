export const adjustmentReasons = ["opening", "count", "damaged", "lost", "own_use", "found"] as const;
export type AdjustmentReason = (typeof adjustmentReasons)[number];

/** Reasons that take stock away. "count" can go either way. */
export const removingReasons: readonly AdjustmentReason[] = ["damaged", "lost", "own_use"];
