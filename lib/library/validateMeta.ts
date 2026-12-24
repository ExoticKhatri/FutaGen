import { isAiProvider } from "@/lib/settings/appSettings";
import type { GenerationMeta } from "@/types/library";
import type { TraitTitles } from "@/types/data";

/**
 * Server-side boundary check for the metadata the client sends along with a
 * generation. Builds a fresh object from known fields only, with size caps, so
 * nothing unexpected (or huge) ever reaches storage.
 */

const MAX_SHORT = 300;
const MAX_PROMPT = 20_000;
const MAX_TRAIT_ENTRIES = 24;
const MAX_SUMMARY_ROWS = 12;
const BODY_KEYS = ["heightIn", "mass", "muscle", "balance", "waist", "bust", "glutes"] as const;

type Raw = Record<string, unknown>;

const isRecord = (value: unknown): value is Raw => typeof value === "object" && value !== null && !Array.isArray(value);

function text(value: unknown, max: number): string | null {
  return typeof value === "string" && value.length <= max ? value : null;
}

function labeled(value: unknown): { id: string; label: string } | null {
  if (!isRecord(value)) return null;
  const id = text(value.id, MAX_SHORT);
  const label = text(value.label, MAX_SHORT);
  return id !== null && label !== null ? { id, label } : null;
}

function traits(value: unknown): TraitTitles | null {
  if (!isRecord(value)) return null;
  const entries = Object.entries(value);
  if (entries.length > MAX_TRAIT_ENTRIES) return null;
  const result: Record<string, string | string[]> = {};
  for (const [key, entry] of entries) {
    if (typeof entry === "string" && entry.length <= MAX_SHORT) {
      result[key] = entry;
    } else if (Array.isArray(entry) && entry.length <= MAX_TRAIT_ENTRIES && entry.every((e) => text(e, MAX_SHORT) !== null)) {
      result[key] = entry as string[];
    } else {
      return null;
    }
  }
  return result as TraitTitles;
}

function body(value: unknown): GenerationMeta["body"] | null {
  if (!isRecord(value) || !isRecord(value.values) || !Array.isArray(value.summary)) return null;
  if (value.summary.length > MAX_SUMMARY_ROWS) return null;

  const values = {} as Record<(typeof BODY_KEYS)[number], number>;
  for (const key of BODY_KEYS) {
    const n = value.values[key];
    if (typeof n !== "number" || !Number.isFinite(n)) return null;
    values[key] = n;
  }

  const summary: [string, string][] = [];
  for (const row of value.summary) {
    if (!Array.isArray(row) || row.length !== 2) return null;
    const label = text(row[0], MAX_SHORT);
    const rowValue = text(row[1], MAX_SHORT);
    if (label === null || rowValue === null) return null;
    summary.push([label, rowValue]);
  }
  return { values, summary };
}

export function parseGenerationMeta(input: unknown): GenerationMeta | null {
  if (!isRecord(input)) return null;

  const seed = text(input.seed, MAX_SHORT);
  const composition = labeled(input.composition);
  const artStyle = labeled(input.artStyle);
  const ratio = labeled(input.ratio);
  const traitTitles = traits(input.traits);
  const parsedBody = body(input.body);
  const semiPrompt = text(input.semiPrompt, MAX_PROMPT);
  const prompt = text(input.prompt, MAX_PROMPT);
  const { promptProvider, imageProvider, promptEnhanced } = input;

  if (
    seed === null || !composition || !artStyle || !ratio || !traitTitles || !parsedBody ||
    semiPrompt === null || prompt === null || typeof promptEnhanced !== "boolean" ||
    typeof promptProvider !== "string" || !isAiProvider(promptProvider) ||
    typeof imageProvider !== "string" || !isAiProvider(imageProvider)
  ) {
    return null;
  }

  return {
    seed,
    composition,
    artStyle,
    ratio,
    traits: traitTitles,
    body: parsedBody,
    semiPrompt,
    prompt,
    promptEnhanced,
    promptProvider,
    imageProvider,
  };
}

export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Cloudinary cursors are opaque URL-safe tokens. */
export const CURSOR_PATTERN = /^[A-Za-z0-9_-]{1,512}$/;
