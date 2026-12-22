import "server-only";
import { and, eq, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import { addDays, startOf, today } from "@/shared/dates";
import { depreciationAfter, monthsBetween } from "@/shared/money";
import { allowRead, allowWrite, inBusiness, type Context } from "../auth/context";
import { assets, payments } from "../db/schema";
import { rowsOf, type BusinessDb } from "../db/with-business";
import { AppError } from "../errors";
import { record } from "./audit";
import { day, id, name, paisa } from "./inputs";
import { addPayments, cancelPaymentsOf } from "./payments";

export const assetInput = z
  .object({
    id: id,
    name: name,
    boughtOn: day,
    cost: paisa.min(1),
    scrapValue: paisa.nullable().transform((value) => value ?? 0),
    lifeYears: z.int().min(1).max(50),
    /** Empty when it was bought before using Tarazu. */
    methodId: id.nullable(),
  })
  .refine((input) => input.scrapValue < input.cost, { path: ["scrapValue"] })
  .refine((input) => input.boughtOn <= today(), { path: ["boughtOn"] });

export function addAsset(context: Context, input: z.infer<typeof assetInput>) {
  allowWrite(context, "assets.manage", "assets");
  return inBusiness(context, async (tx) => {
    if (await tx.$count(assets, eq(assets.id, input.id))) return { id: input.id };
    await tx.insert(assets).values({
      id: input.id,
      businessId: context.business.id,
      branchId: context.branch.id,
      name: input.name,
      boughtOn: input.boughtOn,
      cost: input.cost,
      scrapValue: input.scrapValue,
      lifeMonths: input.lifeYears * 12,
      createdBy: context.user.id,
    });
    if (input.methodId) {
      await addPayments(tx, context, {
        parts: [{ methodId: input.methodId, amount: input.cost }],
        direction: "out",
        kind: "asset",
        paidAt: input.boughtOn === today() ? new Date() : startOf(input.boughtOn),
        shiftId: null,
        links: { assetId: input.id, note: input.name },
      });
    }
    await record(tx, context, "asset.added", input.id, { name: input.name, cost: input.cost / 100 });
    return { id: input.id };
  });
}

export const disposeInput = z.object({
  disposedOn: day,
  /** Zero when it was thrown away. */
  amount: paisa.nullable().transform((value) => value ?? 0),
  methodId: id.nullable(),
});

/** Sold or thrown away. From that day it has no value in the accounts. */
export function disposeAsset(context: Context, assetId: string, input: z.infer<typeof disposeInput>) {
  allowWrite(context, "assets.manage", "assets");
  return inBusiness(context, async (tx) => {
    const asset = await tx.query.assets.findFirst({ where: eq(assets.id, assetId) });
    if (!asset || asset.cancelledAt) throw new AppError("not_found", 404);
    if (asset.disposedOn) throw new AppError("already_cancelled", 409);
    if (input.disposedOn < asset.boughtOn || input.disposedOn > today()) throw new AppError("invalid", 422);
    if (input.amount > 0 && !input.methodId) throw new AppError("invalid", 422);
    await tx.update(assets).set({ disposedOn: input.disposedOn, disposedFor: input.amount }).where(eq(assets.id, assetId));
    if (input.amount > 0) {
      await addPayments(tx, context, {
        parts: [{ methodId: input.methodId!, amount: input.amount }],
        direction: "in",
        kind: "asset",
        paidAt: input.disposedOn === today() ? new Date() : startOf(input.disposedOn),
        shiftId: null,
        links: { assetId, note: asset.name },
      });
    }
    await record(tx, context, "asset.disposed", assetId, { name: asset.name, amount: input.amount / 100 });
  });
}

/** Removes an asset that was typed by mistake, with its payment. */
export function cancelAsset(context: Context, assetId: string, reason: string | null) {
  allowWrite(context, "assets.manage", "assets");
  return inBusiness(context, async (tx) => {
    const { rowCount } = await tx
      .update(assets)
      .set({ cancelledAt: new Date(), cancelledBy: context.user.id, cancelReason: reason })
      .where(and(eq(assets.id, assetId), isNull(assets.cancelledAt)));
    if (!rowCount) throw new AppError("already_cancelled", 409);
    await cancelPaymentsOf(tx, context, eq(payments.assetId, assetId));
  });
}

export type AssetRow = {
  id: string;
  name: string;
  boughtOn: string;
  cost: number;
  scrapValue: number;
  lifeMonths: number;
  disposedOn: string | null;
  disposedFor: number | null;
  branchId: string;
};

export function readAssets(tx: BusinessDb): Promise<AssetRow[]> {
  return rowsOf<AssetRow>(
    tx,
    sql`select id, name, bought_on as "boughtOn", cost, scrap_value as "scrapValue", life_months as "lifeMonths",
          disposed_on as "disposedOn", disposed_for as "disposedFor", branch_id as "branchId"
        from assets where cancelled_at is null order by bought_on desc, name`,
  );
}

/** How much value an asset had lost by the end of a day. It stops on the day it was sold. */
export function lostBy(asset: AssetRow, until: string): number {
  const last = asset.disposedOn && asset.disposedOn < until ? asset.disposedOn : until;
  return depreciationAfter(asset, monthsBetween(asset.boughtOn, last));
}

/** The value an asset lost in some days. A missing "from" means since it was bought. */
export function lostIn(asset: AssetRow, { from, to }: { from: string | null; to: string }): number {
  const before = from ? addDays(from, -1) : null;
  return lostBy(asset, to) - (before ? lostBy(asset, before) : 0);
}

export function isSoldIn(asset: AssetRow, { from, to }: { from: string | null; to: string }): boolean {
  return asset.disposedOn !== null && asset.disposedOn <= to && (!from || asset.disposedOn >= from);
}

/** What it brought, less what it was still worth on that day. */
export function gainOnSale(asset: AssetRow): number {
  return (asset.disposedFor ?? 0) - (asset.cost - lostBy(asset, asset.disposedOn!));
}

export function listAssets(context: Context) {
  allowRead(context, "assets.manage", "assets");
  return inBusiness(context, async (tx) => {
    const rows = await readAssets(tx);
    const now = today();
    return rows.map((asset) => ({ ...asset, lost: lostBy(asset, now), value: asset.disposedOn ? 0 : asset.cost - lostBy(asset, now) }));
  });
}
