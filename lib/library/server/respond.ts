import "server-only";

/** What a library route answers with. */
export interface RouteReply<T> {
  status: 200 | 400 | 403 | 404 | 410 | 429 | 502 | 503;
  body: T;
}

const NEVER_KEEP = "no-store";
/** Saved details never change. The copy stays in that one browser, for a day. */
export const KEEP_IN_BROWSER = "private, max-age=86400, immutable";

/** The answer of a library route. Refusals are never kept, whatever `cacheControl` says. */
export function respond<T>({ status, body }: RouteReply<T>, cacheControl: string = NEVER_KEEP): Response {
  return Response.json(body, { status, headers: { "Cache-Control": status === 200 ? cacheControl : NEVER_KEEP } });
}
