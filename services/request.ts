/** What a service reports when a request never got a usable answer (offline, server down, cut off). */
export const UNREACHABLE_MESSAGE = "Couldn't reach the server.";

/** The server gives up on storage after 60 seconds, so by then its own answer should have arrived. */
const TIMEOUT_MS = 70_000;

/** Runs a server call; if it fails, the fallback comes back instead, so no service ever rejects. */
export async function orElse<T>(call: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await call();
  } catch {
    return fallback;
  }
}

interface Reply {
  error: string | null;
}

/** A host's own error page or JSON must not be mistaken for an answer from our routes. */
function isReply(value: unknown): value is Reply {
  if (typeof value !== "object" || value === null || !("error" in value)) return false;
  return value.error === null || typeof value.error === "string";
}

/**
 * Asks one of our own routes. A refusal has the same shape as a success, with `error` filled in, so the
 * status needs no check. The routes say how long an answer may be kept. Rejects without a usable answer.
 */
export async function requestJson<T extends Reply>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
  const body: unknown = await response.json();
  if (!isReply(body)) throw new Error("Not an answer from this app.");
  return body as T;
}
