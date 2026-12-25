import { GENERATOR_CONFIG } from "./config";

/** How many characters the seed encodes (one for now). */
export const CHARACTER_COUNT = GENERATOR_CONFIG.SEED.MIN_CHARACTERS;

/** Only the first character is edited for now; locks and the body panel apply to its block. */
export const CHARACTER_INDEX = 0;
