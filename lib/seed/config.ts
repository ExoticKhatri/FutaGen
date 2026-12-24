/**
 * Global Configuration for Seed Engine
 */

import { ART_STYLES } from '../artStyles';
import { BODY_BLOCK_LENGTH } from '../body/seed';

export const FEATURE_FLAGS = {
  // When true: includes per-trait descriptions (from data/demonlady/) in the prompt.
  // When false: passes trait titles directly — faster and works with empty descriptions.
  USE_TRAIT_DESCRIPTIONS: false,
};

// The body is not a list trait: it is a block of sliders (see lib/body/seed.ts)
// that sits at the front of every character's unit. Every other slot is
// positioned relative to its end, so growing the body block moves them
// together instead of needing each offset rewritten by hand.
const BODY_END = BODY_BLOCK_LENGTH;

export const GENERATOR_CONFIG = {
  SEED: {
    // Seed layout version, written as the first character of every seed. Layout
    // changes bump it, so a later reader can tell which layout a saved seed used.
    // v1 (25-char unit, 2-char body slot) is retired; v2 is the slider body system.
    VERSION: "2",
    VERSION_LENGTH: 1,
    // Characters consumed to encode ONE character's full set:
    // body block + 8 standard traits x 2 + 1 special_count + 3 special slots x 2.
    // Total seed length = VERSION_LENGTH + UNIT_LENGTH * characterCount.
    UNIT_LENGTH: BODY_END + 23,
    MIN_CHARACTERS: 1,
    MAX_CHARACTERS: 4,
    // The body block (height + build + silhouette + bust + glutes).
    BODY: { offset: 0, length: BODY_BLOCK_LENGTH },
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
      skin:    { offset: BODY_END + 14, length: 2, enabled: true },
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

  COMPOSITIONS: [
    { id: 'full_body', label: 'Full Body' },
    { id: 'mid_shot', label: 'Head to Knees' },
    { id: 'portrait', label: 'Head to Hips'},
    { id: 'close_up', label: 'Extreme Closeup'},
  ],

  // Defined in lib/artStyles.ts and re-exported here so the rest of the
  // app still reads styles off GENERATOR_CONFIG.ART_STYLES as before.
  ART_STYLES,
};
