import { GENERATOR_CONFIG } from "./config";
import { MappedTraits } from "@/types/data";
import { StandardTraitCategory, TraitCategory } from "@/types/traits";
import { BODY_BLOCK_LENGTH, decodeBody, encodeBody } from "@/lib/body/seed";
import type { BodyValues } from "@/lib/body/model";

const { UNIT_LENGTH, MIN_CHARACTERS, MAX_CHARACTERS, VERSION, VERSION_LENGTH, BODY } = GENERATOR_CONFIG.SEED;

/** Position of a per-unit `offset` inside the given character's block, counted from the start of the seed. */
const unitOffset = (characterIndex: number, offset: number): number =>
  VERSION_LENGTH + characterIndex * UNIT_LENGTH + offset;

/** A TRAIT_MAP entry is "on" unless explicitly flagged `enabled: false`. */
const isEnabled = (entry: { enabled?: boolean }): boolean => entry.enabled !== false;

/** Total seed length required to hold `characterCount` characters. */
export function seedLengthForCount(characterCount: number): number {
  return VERSION_LENGTH + characterCount * UNIT_LENGTH;
}

/** True when the seed starts with the layout version this build reads. */
export function hasCurrentSeedVersion(seed: string): boolean {
  return seed.substring(0, VERSION_LENGTH) === VERSION;
}

/** How many full character blocks a seed currently holds (at least MIN_CHARACTERS). */
export function characterCountForSeed(seed: string): number {
  return Math.max(MIN_CHARACTERS, Math.floor((seed.length - VERSION_LENGTH) / UNIT_LENGTH));
}

export { UNIT_LENGTH, MIN_CHARACTERS, MAX_CHARACTERS, VERSION as SEED_VERSION };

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
 * DECODER: Translates one character's block of the seed into raw trait
 * segments. Returns the raw 2-char slice for each trait — use resolveTraitIndex
 * in the UI to map these to actual variant indices via modulo.
 *
 * Traits (or special slots) disabled in TRAIT_MAP are decoded as empty —
 * their byte offsets still exist in the seed, they're just never surfaced.
 *
 * @param characterIndex - Which character's block to decode (0-based)
 */
export function decodeSeed(seed: string, characterIndex: number = 0): MappedTraits {
  const map = GENERATOR_CONFIG.SEED.TRAIT_MAP;

  const getSlice = (offset: number, len: number) =>
    seed.substring(unitOffset(characterIndex, offset), unitOffset(characterIndex, offset) + len).toUpperCase();

  const decodeTrait = (entry: { offset: number; length: number; enabled?: boolean }): string =>
    isEnabled(entry) ? getSlice(entry.offset, entry.length) : '';

  const traits: Omit<MappedTraits, 'special'> = {
    eyes:   decodeTrait(map.eyes),
    face:   decodeTrait(map.face),
    hair:   decodeTrait(map.hair),
    horns:  decodeTrait(map.horns),
    mood:   decodeTrait(map.mood),
    outfit: decodeTrait(map.outfit),
    pose:   decodeTrait(map.pose),
    skin:   decodeTrait(map.skin),
  };

  // Special Switch Logic — disabled entirely if special_count itself is off.
  const numSpecialTraits = isEnabled(map.special_count)
    ? parseInt(getSlice(map.special_count.offset, map.special_count.length), 36) % 4
    : 0;

  const specialTraits: string[] = [];
  for (let i = 0; i < numSpecialTraits; i++) {
    const slot = map.special_slots[i];
    if (!slot || !isEnabled(slot)) continue;
    specialTraits.push(getSlice(slot.offset, slot.length));
  }

  return { ...traits, special: specialTraits };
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
 * STANDARD ENCODER: Updates specific characters in a seed for a
 * standard (non-special) trait key.
 *
 * @param currentSeed   - The full seed string
 * @param characterIndex - Which character's block to write into (0-based)
 * @param traitKey      - Which trait to update (must NOT be 'special')
 * @param newValue      - The exact base36_map value to write (e.g. "1A")
 */
/** Only the standard (non-array) trait entries — safe to index by key */
const STANDARD_TRAIT_MAP: Record<Exclude<keyof MappedTraits, 'special'>, { offset: number; length: number; enabled?: boolean }> = {
  eyes:   GENERATOR_CONFIG.SEED.TRAIT_MAP.eyes,
  face:   GENERATOR_CONFIG.SEED.TRAIT_MAP.face,
  hair:   GENERATOR_CONFIG.SEED.TRAIT_MAP.hair,
  horns:  GENERATOR_CONFIG.SEED.TRAIT_MAP.horns,
  mood:   GENERATOR_CONFIG.SEED.TRAIT_MAP.mood,
  outfit: GENERATOR_CONFIG.SEED.TRAIT_MAP.outfit,
  pose:   GENERATOR_CONFIG.SEED.TRAIT_MAP.pose,
  skin:   GENERATOR_CONFIG.SEED.TRAIT_MAP.skin,
};

export function encodeSeed(
  currentSeed: string,
  characterIndex: number,
  traitKey: Exclude<keyof MappedTraits, 'special'>,
  newValue: string
): string {
  const map = STANDARD_TRAIT_MAP[traitKey];
  if (!map || !isEnabled(map)) return currentSeed;

  // Normalise: uppercase, then LEFT-pad with zeros to the required length.
  // padStart (not padEnd) ensures "3" → "03", not "30".
  const normalised = newValue.toUpperCase().padStart(map.length, '0');
  const seedArray   = currentSeed.split('');
  const base = unitOffset(characterIndex, map.offset);

  for (let i = 0; i < map.length; i++) {
    seedArray[base + i] = normalised[i];
  }

  return seedArray.join('');
}

/**
 * SPECIAL ENCODER: Updates one of the three special trait slots in the seed.
 * No-ops if the slot (or the special category as a whole) is disabled.
 *
 * @param currentSeed    - The full seed string
 * @param characterIndex - Which character's block to write into (0-based)
 * @param slotIndex      - Which special slot (0, 1, or 2)
 * @param newValue       - The exact base36_map value to write (e.g. "0Z")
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

  // LEFT-pad so "3" → "03", not "30".
  const normalised = newValue.toUpperCase().padStart(slot.length, '0');
  const seedArray  = currentSeed.split('');
  const base = unitOffset(characterIndex, slot.offset);

  for (let i = 0; i < slot.length; i++) {
    seedArray[base + i] = normalised[i];
  }

  return seedArray.join('');
}

/**
 * Reads a special slot's raw 2-char segment directly by its physical offset,
 * regardless of whether special_count currently considers it active. Lets a
 * locked-but-currently-inactive slot still be restored verbatim on reroll.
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

const STANDARD_TRAIT_CATEGORIES: StandardTraitCategory[] = [
  'eyes', 'face', 'hair', 'horns', 'mood', 'outfit', 'pose', 'skin',
];

/**
 * Which trait categories are currently selectable — the enabled standard
 * traits, plus 'special' if the special category itself is enabled.
 * Drives both what TraitGrid renders and which tables get queried.
 */
export function getEnabledTraitCategories(): TraitCategory[] {
  const map = GENERATOR_CONFIG.SEED.TRAIT_MAP;
  const standard = STANDARD_TRAIT_CATEGORIES.filter(cat => isEnabled(map[cat]));
  return isEnabled(map.special_count) ? [...standard, 'special'] : standard;
}

/**
 * Reads the current active special-trait count from the seed (0–3)
 * for the given character's block. Returns 0 if the special category
 * is disabled entirely.
 */
export function getNumSpecialTraits(seed: string, characterIndex: number = 0): number {
  const specialCount = GENERATOR_CONFIG.SEED.TRAIT_MAP.special_count;
  if (!isEnabled(specialCount)) return 0;

  const base = unitOffset(characterIndex, specialCount.offset);
  const countChar = seed.substring(base, base + specialCount.length).toUpperCase();
  return parseInt(countChar, 36) % 4;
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

  const clamped = Math.max(0, Math.min(getEnabledSpecialSlotCount(), count));
  const seedArray = currentSeed.split("");
  seedArray[unitOffset(characterIndex, specialCount.offset)] = clamped.toString(36).toUpperCase();
  return seedArray.join("");
}
