import { z } from "zod";
import { route } from "@/server/api";
import { day } from "@/server/services/inputs";
import { getPayroll } from "@/server/services/payroll";

export const GET = route({ query: z.object({ month: day }) }, ({ context, query }) => getPayroll(context, query.month));
