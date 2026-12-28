import "server-only";
import { setTimeout as wait } from "node:timers/promises";
import { PROVIDERS, type AiProvider } from "@/lib/settings/providers";
import { explainError, explainStatus, isConnectionFailure, redact } from "./failure";

export const TEXT_TIMEOUT_MS = 90_000;
/** Just under the 300 seconds after which Node gives up on an answer by itself, with a less clear error. */
export const IMAGE_TIMEOUT_MS = 280_000;

interface AiRequest {
  provider: AiProvider;
  url: string;
  apiKey: string;
  body: unknown;
  timeoutMs: number;
  headers?: Record<string, string>;
  /** Tries once more after a short outage. Only for calls that cost next to nothing: the first one may be billed too. */
  retry?: boolean;
}

/** `json` is the provider's answer, unchecked. */
type AiResponse<T> = { json: T; error: null } | { json: null; error: string };

const RETRY_WAIT_MS = 500;

/** `brief`: worth asking again right away. */
type Attempt<T> = { response: AiResponse<T>; brief: boolean };

const authHeader = (provider: AiProvider, apiKey: string): Record<string, string> =>
  provider === "openai" ? { Authorization: `Bearer ${apiKey}` } : { "x-goog-api-key": apiKey };

async function attempt<T>({ provider, url, apiKey, body, timeoutMs, headers }: AiRequest): Promise<Attempt<T>> {
  const { name } = PROVIDERS[provider];
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeader(provider, apiKey), ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`${name} request failed (${response.status}):`, redact(errorText, apiKey));
      return { response: { json: null, error: explainStatus(name, response.status, errorText) }, brief: response.status >= 500 };
    }
    return { response: { json: (await response.json()) as T, error: null }, brief: false };
  } catch (error: unknown) {
    console.error(`${name} request failed:`, redact(String(error), apiKey));
    return { response: { json: null, error: explainError(name, error, timeoutMs) }, brief: isConnectionFailure(error) };
  }
}

/**
 * One call to an AI provider. Never throws: whatever goes wrong comes back as a short reason fit to show,
 * with the details in the server log.
 */
export async function requestAi<T>(request: AiRequest): Promise<AiResponse<T>> {
  const first = await attempt<T>(request);
  if (!request.retry || !first.brief) return first.response;
  await wait(RETRY_WAIT_MS);
  return (await attempt<T>(request)).response;
}
