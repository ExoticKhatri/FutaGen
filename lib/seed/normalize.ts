import { SEED_LENGTH } from "./config";

/** The one form a seed is stored, shown and logged in: upper-case base36, nothing else. */
const NON_SEED_CHARS = /[^A-Z0-9]/g;

/** Upper-cases `raw` and drops everything a seed cannot contain, then caps it at `maxLength`. */
export function normalizeSeed(raw: string, maxLength: number): string {
  return raw.toUpperCase().replace(NON_SEED_CHARS, "").slice(0, maxLength);
}

/** Whether a normalised seed describes a whole character; a shorter one is still being typed. */
export const isCompleteSeed = (seed: string): boolean => seed.length === SEED_LENGTH;

/**
 * Where a caret that sat at `caret` in `raw` lands once `raw` is normalised: the number of
 * valid characters before it, so typing or pasting mid-seed doesn't throw the caret to the end.
 */
export function normalizedCaret(raw: string, caret: number, maxLength: number): number {
  return Math.min(normalizeSeed(raw.slice(0, caret), Number.POSITIVE_INFINITY).length, maxLength);
}
