import { TraitCategory, TraitVariant } from "@/types/traits";
import { notCoveredBySkin } from "@/lib/skin/covered";
import { buildVariants } from "@/lib/seed/variants";
import { HAIR_TITLES } from "./hair";
import { HORNS_TITLES } from "./horns";
import { OUTFIT_TITLES } from "./outfit";
import { POSE_TITLES } from "./pose";
import { SKIN_TITLES } from "./skin";
import { SPECIAL_TITLES } from "./special";

/**
 * Demon Lady character set — local trait data (replaces the old Supabase-backed tables).
 * Only the enabled categories (see GENERATOR_CONFIG.SEED.TRAIT_MAP) have data;
 * a trait's code is its position in the list (see lib/seed/variants.ts).
 */
export const TRAIT_LIBRARY: Partial<Record<TraitCategory, TraitVariant[]>> = {
  hair: buildVariants(HAIR_TITLES),
  horns: buildVariants(HORNS_TITLES),
  outfit: buildVariants(OUTFIT_TITLES),
  pose: buildVariants(POSE_TITLES),
  skin: buildVariants(SKIN_TITLES),
  special: buildVariants(SPECIAL_TITLES.filter(notCoveredBySkin)),
};
