import { CHARACTER_INDEX, GENERATOR_CONFIG } from "@/lib/seed/config";
import { resolveSkin, type SkinValues } from "./model";
import { describeSkin } from "./prompt";
import { decodeSkin, encodeSkin } from "./seed";

const { SKIN, UNIT_LENGTH, VERSION_LENGTH } = GENERATOR_CONFIG.SEED;

const startOf = (characterIndex: number): number => VERSION_LENGTH + characterIndex * UNIT_LENGTH + SKIN.offset;

/** The skin's own characters inside a full seed; short or empty when the seed is. */
export function skinBlock(seed: string, characterIndex: number = CHARACTER_INDEX): string {
  const start = startOf(characterIndex);
  return seed.slice(start, start + SKIN.length);
}

/** Writes the skin into a full seed and leaves the rest alone; a short seed is zero-padded first. */
export function writeSkin(seed: string, values: SkinValues, characterIndex: number = CHARACTER_INDEX): string {
  const start = startOf(characterIndex);
  return seed.slice(0, start).padEnd(start, "0") + encodeSkin(values) + seed.slice(start + SKIN.length);
}

/** One line about the skin a seed holds. */
export const describeSeedSkin = (seed: string, characterIndex: number): string =>
  describeSkin(resolveSkin(decodeSkin(skinBlock(seed, characterIndex))));
