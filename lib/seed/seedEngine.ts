import { GENERATOR_CONFIG } from "./config";
import { STANDARD_TRAIT_CATEGORIES, type StandardTraitCategory } from "@/types/traits";
import { BODY_BLOCK_LENGTH, decodeBody, encodeBody } from "@/lib/body/seed";
import type { BodyValues } from "@/lib/body/model";
import { clamp } from "@/utils/math";

const { UNIT_LENGTH, VERSION_LENGTH, BODY } = GENERATOR_CONFIG.SEED;

/** Position of a per-unit `offset` inside the given character's block, counted from the start of the seed. */
const unitOffset = (characterIndex: number, offset: number): number =>
  VERSION_LENGTH + characterIndex * UNIT_LENGTH + offset;

/** A TRAIT_MAP entry is "on" unless explicitly flagged `enabled: false`. */
const isEnabled = (entry: { enabled?: boolean }): boolean => entry.enabled !== false;

/** A special slot holding this code is switched off, even when the count includes it. */
export const EMPTY_SPECIAL = "ZZ";

/** Writes `value` at `position`, zero-padding a short seed first so the write lands where it should. */
const writeAt = (seed: string, position: number, value: string): string =>
  seed.substring(0, position).padEnd(position, "0") + value + seed.substring(position + value.length);

/**
 * Reads one character's body sliders out of the seed. Always returns a valid
 * body, however short or hand-edited the seed is.
 */
export function readBody(seed: string, characterIndex: number = 0): BodyValues {
  const base = unitOffset(characterIndex, BODY.offset);
  return decodeBody(seed.substring(base, base + BODY_BLOCK_LENGTH));
}

/**
 * Writes one character's body sliders into the seed, leaving every other
 * character untouched. A seed shorter than the block is zero-padded first so
 * the write can never leave a gap.
 */
export function writeBody(seed: string, characterIndex: number, body: BodyValues): string {
  const base = unitOffset(characterIndex, BODY.offset);
  const padded = seed.padEnd(base + BODY_BLOCK_LENGTH, "0");
  return padded.substring(0, base) + encodeBody(body) + padded.substring(base + BODY_BLOCK_LENGTH);
}

/**
 * DECODER: the raw 2-char code of each standard trait in one character's block; use resolveTraitIndex to map
 * them to variants. A trait disabled in TRAIT_MAP reads as empty, though its offset still exists in the seed.
 *
 * @param characterIndex - Which character's block to decode (0-based)
 */
export function decodeSeed(seed: string, characterIndex: number = 0): Record<StandardTraitCategory, string> {
  const map = GENERATOR_CONFIG.SEED.TRAIT_MAP;
  const segment = (cat: StandardTraitCategory) => {
    const start = unitOffset(characterIndex, map[cat].offset);
    return isEnabled(map[cat]) ? seed.substring(start, start + map[cat].length).toUpperCase() : "";
  };
  return Object.fromEntries(STANDARD_TRAIT_CATEGORIES.map((cat) => [cat, segment(cat)])) as Record<StandardTraitCategory, string>;
}

/**
 * MODULO RESOLVER: Converts a raw 2-char base36 seed segment into
 * a guaranteed-valid array index for a variants array of any size.
 *
 * @param rawSegment  - The 2-char string extracted from the seed (e.g. "3F")
 * @param variantCount - The number of available variants in the library
 * @returns           - A valid index in [0, variantCount)
 */
export function resolveTraitIndex(rawSegment: string, variantCount: number): number {
  if (variantCount <= 0) return 0;
  const numeric = parseInt(rawSegment, 36) || 0;
  return numeric % variantCount;
}

/**
 * STANDARD ENCODER: writes one standard trait's code into the given character's block.
 *
 * @param newValue - The variant's base36 code (e.g. "1A")
 */
export function encodeSeed(
  currentSeed: string,
  characterIndex: number,
  traitKey: StandardTraitCategory,
  newValue: string
): string {
  const entry = GENERATOR_CONFIG.SEED.TRAIT_MAP[traitKey];
  if (!isEnabled(entry)) return currentSeed;
  // padStart (not padEnd): "3" means "03", not "30".
  return writeAt(currentSeed, unitOffset(characterIndex, entry.offset), newValue.toUpperCase().padStart(entry.length, "0"));
}

/**
 * SPECIAL ENCODER: Updates one of the three special trait slots in the seed.
 * No-ops if the slot (or the special category as a whole) is disabled.
 *
 * @param currentSeed    - The full seed string
 * @param characterIndex - Which character's block to write into (0-based)
 * @param slotIndex      - Which special slot (0, 1, or 2)
 * @param newValue       - The exact code to write (e.g. "0Z")
 */
export function encodeSpecialSlot(
  currentSeed: string,
  characterIndex: number,
  slotIndex: number,
  newValue: string
): string {
  const { special_count, special_slots } = GENERATOR_CONFIG.SEED.TRAIT_MAP;
  if (!isEnabled(special_count)) return currentSeed;
  if (slotIndex < 0 || slotIndex >= special_slots.length) return currentSeed;

  const slot = special_slots[slotIndex];
  if (!isEnabled(slot)) return currentSeed;

  return writeAt(currentSeed, unitOffset(characterIndex, slot.offset), newValue.toUpperCase().padStart(slot.length, "0"));
}

/**
 * Reads a special slot's raw 2-char segment directly by its physical offset,
 * regardless of whether special_count currently considers it active.
 */
export function getRawSpecialSlot(seed: string, characterIndex: number, slotIndex: number): string {
  const { special_slots } = GENERATOR_CONFIG.SEED.TRAIT_MAP;
  const slot = special_slots[slotIndex];
  if (!slot) return "";

  const base = unitOffset(characterIndex, slot.offset);
  return seed.substring(base, base + slot.length).toUpperCase();
}

/**
 * How many special slots are actually selectable right now (0–3).
 * Mirrors the `enabled` flags on TRAIT_MAP.special_slots.
 */
export function getEnabledSpecialSlotCount(): number {
  const { special_count, special_slots } = GENERATOR_CONFIG.SEED.TRAIT_MAP;
  if (!isEnabled(special_count)) return 0;
  return special_slots.filter(isEnabled).length;
}

/**
 * How many special slots the seed has in use for the given character's block: never more
 * than are enabled, and 0 when the character is missing or the category is disabled.
 */
export function getNumSpecialTraits(seed: string, characterIndex: number = 0): number {
  const specialCount = GENERATOR_CONFIG.SEED.TRAIT_MAP.special_count;
  if (!isEnabled(specialCount)) return 0;

  const base = unitOffset(characterIndex, specialCount.offset);
  const countChar = seed.substring(base, base + specialCount.length).toUpperCase();
  // The seed counts 0–3, whatever number of slots is enabled.
  return Math.min((parseInt(countChar, 36) || 0) % 4, getEnabledSpecialSlotCount());
}

/**
 * SPECIAL COUNT ENCODER: Writes the number of active special traits
 * into the given character's special_count slot. Clamped to
 * [0, number of enabled special slots] — no-ops entirely if the
 * special category itself is disabled.
 *
 * @param currentSeed    - The full seed string
 * @param characterIndex - Which character's block to write into (0-based)
 * @param count          - How many special slots to activate
 */
export function encodeSpecialCount(currentSeed: string, characterIndex: number, count: number): string {
  const specialCount = GENERATOR_CONFIG.SEED.TRAIT_MAP.special_count;
  if (!isEnabled(specialCount)) return currentSeed;

  const clamped = clamp(count, 0, getEnabledSpecialSlotCount());
  return writeAt(currentSeed, unitOffset(characterIndex, specialCount.offset), clamped.toString(36).toUpperCase());
}
