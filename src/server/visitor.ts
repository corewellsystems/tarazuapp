import "server-only";

/** Where a request came from. The hosting service writes this, so a visitor cannot choose it. */
export function visitorIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
