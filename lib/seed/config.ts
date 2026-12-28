/**
 * Global Configuration for Seed Engine
 */

import { BODY_BLOCK_LENGTH } from '../body/seed';
import { SKIN_BLOCK_LENGTH } from '@/lib/skin/seed';

// The body is not a list trait: it is a block of sliders (see lib/body/seed.ts)
// that sits at the front of every character's unit. Every other slot is
// positioned relative to its end, so growing the body block moves them
// together instead of needing each offset rewritten by hand.
const BODY_END = BODY_BLOCK_LENGTH;
/** Where the list traits stop and the skin block (lib/skin) starts. */
const TRAITS_END = BODY_END + 23;

export const GENERATOR_CONFIG = {
  SEED: {
    // Seed layout version, written as the first character of every seed. Layout
    // changes bump it, so a later reader can tell which layout a saved seed used.
    // v1 (25-char unit, 2-char body slot) is retired; v2 is the slider body system,
    // v3 adds the skin block at the end.
    VERSION: "3",
    VERSION_LENGTH: 1,
    // Characters consumed to encode ONE character's full set:
    // body block + 8 standard traits x 2 + 1 special_count + 3 special slots x 2 + skin block.
    // Total seed length = VERSION_LENGTH + UNIT_LENGTH * characterCount.
    UNIT_LENGTH: TRAITS_END + SKIN_BLOCK_LENGTH,
    // The body block (height + build + silhouette + bust + glutes).
    BODY: { offset: 0, length: BODY_BLOCK_LENGTH },
    // Last in the unit, so nothing else moves because of it.
    SKIN: { offset: TRAITS_END, length: SKIN_BLOCK_LENGTH },
    // Defines where each trait starts *within a single character's block*
    // and how many characters it consumes. Shift by VERSION_LENGTH +
    // (characterIndex * UNIT_LENGTH) to locate a character's block in the full seed.
    // `enabled: false` hides a trait from selection (e.g. TraitGrid) without
    // touching its byte offset — the seed layout stays fixed either way.
    TRAIT_MAP: {
      eyes:    { offset: BODY_END,      length: 2, enabled: false },
      face:    { offset: BODY_END + 2,  length: 2, enabled: false },
      hair:    { offset: BODY_END + 4,  length: 2, enabled: true },
      horns:   { offset: BODY_END + 6,  length: 2, enabled: true },
      mood:    { offset: BODY_END + 8,  length: 2, enabled: false },
      outfit:  { offset: BODY_END + 10, length: 2, enabled: true },
      pose:    { offset: BODY_END + 12, length: 2, enabled: true },
      skin:    { offset: BODY_END + 14, length: 2, enabled: false }, // the old list; lib/skin replaces it
      // SPECIAL LOGIC:
      // the char right after skin decides "How many" special traits (0-3)
      // pairs starting right after it are the potential special traits.
      // Each slot below has its own `enabled` flag — disabling one still
      // leaves the byte offsets untouched, it just takes that slot out of rotation.
      special_count:   { offset: BODY_END + 16, length: 1, enabled: true },
      special_slots: [
        { offset: BODY_END + 17, length: 2, enabled: true },
        { offset: BODY_END + 19, length: 2, enabled: true },
        { offset: BODY_END + 21, length: 2, enabled: false },
      ]
    },
  },
};

/** How many characters the seed encodes (one for now). */
export const CHARACTER_COUNT = 1;

/** The full length of a seed in this app. */
export const SEED_LENGTH = GENERATOR_CONFIG.SEED.VERSION_LENGTH + GENERATOR_CONFIG.SEED.UNIT_LENGTH * CHARACTER_COUNT;

/** Only the first character is edited for now; locks and the body panel apply to its block. */
export const CHARACTER_INDEX = 0;
