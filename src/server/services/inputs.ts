import { z } from "zod";

/** Input rules shared by every service. The mobile app can use them too. */

export const id = z.uuid();
export const name = z.string().trim().min(1).max(120);
export const note = z.string().trim().max(500);
export const address = z.string().trim().max(300);
/** Why something is being cancelled. */
export const cancelReason = z.object({ reason: note.nullable().default(null) });

/** A Pakistani number in any usual style: 0300 1234567, +92 300 1234567 or 021 34567890. */
export const phone = z
  .string()
  .trim()
  .transform((text) => text.replace(/[\s-]/g, "").replace(/^(\+?92)(?=\d{9,10}$)/, "0"))
  .pipe(z.string().regex(/^0\d{9,10}$/));

const mostPaisa = 100_000_000_000_00; // Rs 100 billion
const mostQuantity = 1_000_000_000_000; // 1 billion pieces

/** Money in whole paisa. */
export const paisa = z.int().min(0).max(mostPaisa);
/** Quantity in whole thousandths, more than zero. */
export const quantity = z.int().min(1).max(mostQuantity);
/** A percentage in basis points. 18% is 1800. */
export const rate = z.int().min(0).max(10_000);

/** A Pakistan day, such as 2026-12-19. */
export const day = z.iso.date();
/** A moment. Nothing can be dated in the future, apart from a small clock difference. */
export const pastMoment = z.iso
  .datetime({ offset: true })
  .transform((text) => new Date(text))
  .refine((moment) => moment.getTime() <= Date.now() + 10 * 60 * 1000);

export const discount = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("amount"), amount: paisa }),
  z.object({ kind: z.literal("percent"), rate }),
]);

export const period = z.object({ from: day, to: day }).refine(({ from, to }) => from <= to);
export type Period = z.infer<typeof period>;
