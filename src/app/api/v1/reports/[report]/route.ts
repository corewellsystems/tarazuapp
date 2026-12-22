import { z } from "zod";
import { route } from "@/server/api";
import { day } from "@/server/services/inputs";
import { getProfitAndLoss, runReport } from "@/server/services/reports";

const query = z.object({ from: day, to: day, branch: z.enum(["all", "this"]).default("this") });

export const GET = route({ query }, ({ context, params, query: { from, to, branch } }) =>
  params.report === "profit-loss"
    ? getProfitAndLoss(context, { from, to }, branch)
    : runReport(context, params.report!, { from, to }, branch),
);
