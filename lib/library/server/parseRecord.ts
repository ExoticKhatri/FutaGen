import "server-only";
import type { GenerationRecord } from "@/types/library";
import { isObject } from "@/utils/guards";

const isText = (value: unknown): value is string => typeof value === "string";

const isTraitValue = (value: unknown): boolean => isText(value) || (Array.isArray(value) && value.every(isText));

const isRow = (row: unknown): boolean => Array.isArray(row) && row.length === 2 && row.every(isText);

/** Newer fields are missing on older records. */
const isOptionalChoice = (value: unknown): boolean => value === undefined || (isObject(value) && isText(value.label));

/**
 * A stored record is outside data. Returns it only if everything the app reads from it has the right
 * shape, so a damaged or foreign file shows an error instead of breaking the page.
 */
export function parseRecord(input: unknown, id: string): GenerationRecord | null {
  if (!isObject(input) || input.id !== id) return null;
  const { mode, background, prompt, semiPrompt, promptProvider, imageProvider, traits, body } = input;
  if (![prompt, semiPrompt, promptProvider, imageProvider].every(isText)) return null;
  if (![mode, background].every(isOptionalChoice)) return null;
  if (!isObject(traits) || !Object.values(traits).every(isTraitValue)) return null;
  if (!isObject(body) || !Array.isArray(body.summary) || !body.summary.every(isRow)) return null;
  return input as unknown as GenerationRecord;
}
