import { TraitCategory, TraitVariant } from "@/types/traits";
import { buildVariants } from "../traitBuilder";
import { BODY_TITLES } from "./body";
import { HAIR_TITLES } from "./hair";
import { HORNS_TITLES } from "./horns";
import { OUTFIT_TITLES } from "./outfit";
import { POSE_TITLES } from "./pose";
import { SKIN_TITLES } from "./skin";
import { SPECIAL_TITLES } from "./special";

/**
 * Demon Lady character set — local trait data (replaces the old Supabase-backed tables).
 * Only the enabled categories (see GENERATOR_CONFIG.SEED.TRAIT_MAP) have data;
 * index order is preserved into base10_map / base36_map so existing seeds keep decoding the same way.
 */
export const TRAIT_LIBRARY: Partial<Record<TraitCategory, TraitVariant[]>> = {
  body: buildVariants("body", BODY_TITLES),
  hair: buildVariants("hair", HAIR_TITLES),
  horns: buildVariants("horns", HORNS_TITLES),
  outfit: buildVariants("outfit", OUTFIT_TITLES),
  pose: buildVariants("pose", POSE_TITLES),
  skin: buildVariants("skin", SKIN_TITLES),
  special: buildVariants("special", SPECIAL_TITLES),
};
