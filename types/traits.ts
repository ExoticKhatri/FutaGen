/** Trait categories and the shape of one selectable variant. */

/** The single-slot traits, in the order the panel shows them. Which ones are on is set in lib/seed/config.ts. */
export const STANDARD_TRAIT_CATEGORIES = ["eyes", "face", "hair", "horns", "mood", "outfit", "pose", "skin"] as const;

export type StandardTraitCategory = (typeof STANDARD_TRAIT_CATEGORIES)[number];

/** Every category, including `special`, which is a variable-length list rather than a single slot. */
export type TraitCategory = StandardTraitCategory | "special";

export interface TraitVariant {
  /** Its position in the list as the 2-character base36 code the seed stores */
  code: string;
  /** The name of the variant (e.g., "Curved Obsidian Horns") */
  title: string;
}

/** One character's raw 2-character code per category, as cut out of the seed. */
export type MappedTraits = Record<StandardTraitCategory, string> & { special: string[] };

/** The picked titles per category. */
export type TraitTitles = Partial<Record<TraitCategory, string | string[]>>;

export type TraitLibrary = Partial<Record<TraitCategory, TraitVariant[]>>;
