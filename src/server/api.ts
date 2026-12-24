import "server-only";
import { z } from "zod";
import { getContext, getLogin, refuseLockedApp, type Context } from "./auth/context";
import { AppError } from "./errors";

type Params = Record<string, string>;

type Call<Body, Query> = { context: Context; body: Body; query: Query; params: Params; request: Request };

/**
 * One API address. It checks the login, reads the input, and turns every
 * problem into a fixed code. Permissions are checked inside the services.
 */
export function route<Body = undefined, Query = undefined>(
  input: {
    body?: z.ZodType<Body>;
    query?: z.ZodType<Query>;
    /** Also for the mobile app of a shop that no longer has it. */
    evenLockedApp?: boolean;
  },
  handle: (call: Call<Body, Query>) => Promise<unknown>,
) {
  return (request: Request, extra: { params: Promise<Params> }) =>
    answer(request, async () => {
      const context = await getContext();
      if (!context) throw (await getLogin()) ? new AppError("no_shop", 403) : new AppError("sign_in", 401);
      if (!input.evenLockedApp) await refuseLockedApp(context);
      const query = input.query?.parse(Object.fromEntries(new URL(request.url).searchParams));
      const body = input.body ? await readBody(request, input.body) : undefined;
      return handle({ context, body: body as Body, query: query as Query, params: await extra.params, request });
    });
}

/** Runs the work and gives its result, or a clear error, as JSON. */
export async function answer(request: Request, work: () => Promise<unknown>): Promise<Response> {
  try {
    if (request.method !== "GET") refuseOtherSites(request);
    const result = await work();
    return result instanceof Response ? result : Response.json({ data: result ?? null });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function readBody<Body>(request: Request, schema: z.ZodType<Body>): Promise<Body> {
  const json = await request.json().catch(() => {
    throw new AppError("invalid", 400);
  });
  return schema.parse(json);
}

/** Another website must not be able to use someone's login to change their shop. */
function refuseOtherSites(request: Request): void {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) throw new AppError("not_allowed", 403);
}

function errorResponse(error: unknown): Response {
  if (error instanceof AppError) {
    return Response.json({ error: { code: error.code, details: error.details } }, { status: error.status });
  }
  if (error instanceof z.ZodError) {
    const fields = [...new Set(error.issues.map((issue) => issue.path.join(".")))];
    return Response.json({ error: { code: "invalid", fields } }, { status: 422 });
  }

  const database = databaseCode(error);
  if (database === "23505") return Response.json({ error: { code: "already_exists" } }, { status: 409 });
  if (database === "23503") return Response.json({ error: { code: "not_found" } }, { status: 404 });
  if (database === "22P02") return Response.json({ error: { code: "invalid" } }, { status: 422 });

  console.error(error);
  return Response.json({ error: { code: "unexpected" } }, { status: 500 });
}

function databaseCode(error: unknown): string | undefined {
  const cause = (error as { cause?: { code?: string } })?.cause;
  return cause?.code ?? (error as { code?: string })?.code;
}
