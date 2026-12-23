/**
 * Global Configuration for Seed Engine
 */

import { ART_STYLES } from '../artStyles';

export const FEATURE_FLAGS = {
  // When true: includes per-trait descriptions (from data/demonlady/) in the prompt.
  // When false: passes trait titles directly — faster and works with empty descriptions.
  USE_TRAIT_DESCRIPTIONS: false,
};

export const GENERATOR_CONFIG = {
  SEED: {
    // Characters consumed to encode ONE character's full trait set
    // (9 standard traits x 2 + 1 special_count + 3 special slots x 2 = 25).
    // Total seed length = UNIT_LENGTH * characterCount.
    UNIT_LENGTH: 25,
    MIN_CHARACTERS: 1,
    MAX_CHARACTERS: 4,
  // Defines where each trait starts *within a single character's block*
  // and how many characters it consumes. Shift by (characterIndex * UNIT_LENGTH)
  // to locate a given character's block inside the full seed.
    // `enabled: false` hides a trait from selection (e.g. TraitGrid) without
    // touching its byte offset — the seed layout stays fixed either way.
    TRAIT_MAP: {
      body:    { offset: 0,  length: 2, enabled: true },
      eyes:    { offset: 2,  length: 2, enabled: false },
      face:    { offset: 4,  length: 2, enabled: false },
      hair:    { offset: 6,  length: 2, enabled: true },
      horns:   { offset: 8,  length: 2, enabled: true },
      mood:    { offset: 10, length: 2, enabled: false },
      outfit:  { offset: 12, length: 2, enabled: true },
      pose:    { offset: 14, length: 2, enabled: true },
      skin:    { offset: 16, length: 2, enabled: true },
      // SPECIAL LOGIC:
      // char at index 18 decides "How many" special traits (0-3)
      // pairs starting from index 19 are the potential special traits.
      // Each slot below has its own `enabled` flag — disabling one still
      // leaves the byte offsets untouched, it just takes that slot out of rotation.
      special_count:   { offset: 18, length: 1, enabled: true },
      special_slots: [
        { offset: 19, length: 2, enabled: true },
        { offset: 21, length: 2, enabled: true },
        { offset: 23, length: 2, enabled: false },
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
