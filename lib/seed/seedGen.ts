import { DEFAULT_BODY, type BodyControl } from "@/lib/body/model";
import { rollBody } from "@/lib/body/roll";
import { GENERATOR_CONFIG } from "./config";
import { UNIT_LENGTH, seedLengthForCount, writeBody } from "./seedEngine";

const CHARS = "0123456789abcdefghijklmnopqrstuvwxyz";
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
export const generateRandomSeed = (characterCount: number): string => {
  let seed: string = GENERATOR_CONFIG.SEED.VERSION;
  for (let i = 0; i < characterCount; i++) seed = randomUnit(seed, i);
  return seed;
};

/**
 * Resizes an existing seed to match `characterCount`: truncates when
 * shrinking, or appends fresh random character blocks when growing —
 * existing characters' traits are left untouched.
 */
export const resizeSeedForCharacterCount = (seed: string, characterCount: number): string => {
  const targetLength = seedLengthForCount(characterCount);
  if (seed.length >= targetLength) return seed.slice(0, targetLength);

  let resized = seed;
  while (resized.length < targetLength) {
    resized = randomUnit(resized, Math.floor((resized.length - GENERATOR_CONFIG.SEED.VERSION_LENGTH) / UNIT_LENGTH));
  }
  return resized.slice(0, targetLength);
};
