import "server-only";

/**
 * What a failed provider call means to the person using the app. The provider's own wording is never
 * passed on: it can hold part of the key, account ids or long technical text.
 */

const OUT_OF_CREDIT = /insufficient_quota|billing_hard_limit|billing_not_active|credits are depleted/i;
const BAD_KEY = /API_KEY_INVALID|API key not valid|API key expired|invalid_api_key/i;
const REFUSED = /moderation_blocked|content_policy|safety system|PROHIBITED_CONTENT/i;

export const refusedMessage = (provider: string): string => `${provider} refused this prompt because of its content rules.`;

/** Why a provider answered with an error status. `body` is only searched, never quoted. */
export function explainStatus(provider: string, status: number, body: string): string {
  if (status === 402 || OUT_OF_CREDIT.test(body)) return `Your ${provider} account is out of credit.`;
  if (status === 401 || BAD_KEY.test(body)) return `${provider} rejected the API key. Check it in Settings.`;
  if (status === 403) return `This ${provider} key isn't allowed to use this model.`;
  if (status === 404) return `The ${provider} model isn't available for this key.`;
  if (status === 429) return `${provider}'s limit for this key is reached. Wait a little, or check your account.`;
  if (REFUSED.test(body)) return refusedMessage(provider);
  if (status >= 500) return `${provider} is having problems right now. Try again in a little while.`;
  return `${provider} didn't accept the request (${status}).`;
}

const isTimeout = (error: unknown): boolean => error instanceof Error && error.name === "TimeoutError";

/** fetch refuses to send a header with characters that no real key contains. */
const isUnsendableKey = (error: unknown): boolean =>
  error instanceof TypeError && /ByteString|header.*value/i.test(error.message);

/** The request never got through; fetch reports that, like an unusable key, as a TypeError. */
export const isConnectionFailure = (error: unknown): boolean => error instanceof TypeError && !isUnsendableKey(error);

/** Why no usable answer came back at all. */
export function explainError(provider: string, error: unknown, timeoutMs: number): string {
  if (isTimeout(error)) return `${provider} took too long to answer (over ${Math.round(timeoutMs / 1000)} seconds). Try again.`;
  if (isUnsendableKey(error)) return `The ${provider} API key has characters that can't be used. Check it in Settings.`;
  if (error instanceof SyntaxError) return `${provider} sent an answer that couldn't be read.`;
  return `Couldn't reach ${provider}.`;
}

const MAX_LOG_LENGTH = 1000;
const KEY_LIKE = /\b(?:sk-[\w*-]{6,}|AIza[\w*-]{6,}|AQ\.[\w*-]{6,})/g;

/** Text fit for the server log: keys taken out, then cut to a sensible length. */
export function redact(text: string, apiKey: string): string {
  return text.replaceAll(apiKey, "[key]").replace(KEY_LIKE, "[key]").slice(0, MAX_LOG_LENGTH);
}
