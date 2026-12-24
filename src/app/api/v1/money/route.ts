import { route } from "@/server/api";
import { period } from "@/server/services/inputs";
import { listCash, listMethodBalances, listMoneyCategories } from "@/server/services/payments";

/** Money in and out between two days, what each payment method holds, and the expense names used before. */
export const GET = route({ query: period }, async ({ context, query }) => {
  const [entries, methods, categories] = await Promise.all([listCash(context, query), listMethodBalances(context), listMoneyCategories(context)]);
  return { entries, methods, categories };
});
