import { DEFAULT_BODY, type BodyControl } from "@/lib/body/model";
import { rollBody } from "@/lib/body/roll";
import { TRAIT_LIBRARY } from "@/data/demonlady";
import type { StandardTraitCategory } from "@/types/traits";
import { CHARACTER_COUNT, CHARACTER_INDEX, GENERATOR_CONFIG } from "./config";
import {
  EMPTY_SPECIAL,
  decodeSeed,
  encodeSeed,
  encodeSpecialCount,
  encodeSpecialSlot,
  getNumSpecialTraits,
  getRawSpecialSlot,
  readBody,
  writeBody,
} from "./seedEngine";
import { replaceDuplicateSpecials, resolveTraits } from "./traits";

const { UNIT_LENGTH, VERSION } = GENERATOR_CONFIG.SEED;
const CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const NO_LOCKS: ReadonlySet<BodyControl> = new Set();

const randomChars = (length: number): string =>
  Array.from({ length }, () => CHARS.charAt(Math.floor(Math.random() * CHARS.length))).join("");

/**
 * One fresh character block. The body is rolled on a bell curve (so most
 * characters get a believable body, with the extremes still reachable)
 * instead of using raw random characters, which would be uniform.
 */
function randomUnit(seedSoFar: string, characterIndex: number): string {
  const withUnit = seedSoFar + randomChars(UNIT_LENGTH);
  return writeBody(withUnit, characterIndex, rollBody(DEFAULT_BODY, NO_LOCKS));
}

/**
 * Generates a random base36 seed sized for `characterCount` characters:
 * the version character, then UNIT_LENGTH chars per character.
 */
const generateRandomSeed = (characterCount: number): string => {
  let seed: string = VERSION;
  for (let i = 0; i < characterCount; i++) seed = randomUnit(seed, i);
  return seed;
};

export interface RerollLocks {
  cats: ReadonlySet<StandardTraitCategory>;
  specialSlots: ReadonlySet<number>;
  body: ReadonlySet<BodyControl>;
}

/**
 * Builds a fresh random seed, then writes each locked trait's current segment back onto it,
 * so locked traits survive a reroll. Only the character at CHARACTER_INDEX is edited.
 */
export function buildRerollSeed(seed: string, locks: RerollLocks): string {
  let next = generateRandomSeed(CHARACTER_COUNT);

  // A fresh seed already carries a freshly rolled body; only re-roll it when
  // some body controls are locked, so those keep their current values.
  if (locks.body.size > 0) {
    next = writeBody(next, CHARACTER_INDEX, rollBody(readBody(seed, CHARACTER_INDEX), locks.body));
  }

  const decoded = decodeSeed(seed, CHARACTER_INDEX);
  locks.cats.forEach((cat) => {
    const rawSegment = decoded[cat];
    if (rawSegment) next = encodeSeed(next, CHARACTER_INDEX, cat, rawSegment);
  });

  const shown = resolveTraits(seed, TRAIT_LIBRARY, CHARACTER_INDEX).special;
  locks.specialSlots.forEach((slot) => {
    // A locked slot that shows nothing stays empty, whatever hidden code the seed has there.
    const kept = shown[slot] === null ? EMPTY_SPECIAL : getRawSpecialSlot(seed, CHARACTER_INDEX, slot);
    next = encodeSpecialSlot(next, CHARACTER_INDEX, slot, kept);
    if (kept !== EMPTY_SPECIAL && getNumSpecialTraits(next, CHARACTER_INDEX) <= slot) {
      next = encodeSpecialCount(next, CHARACTER_INDEX, slot + 1);
    }
  });

  return replaceDuplicateSpecials(next, TRAIT_LIBRARY, locks.specialSlots);
}
