/**
 * What a seed's trait codes mean, and how picking a trait rewrites the seed.
 * Pure: the component only shows the result and reports what was picked.
 */

import { STANDARD_TRAIT_CATEGORIES, type StandardTraitCategory, type TraitLibrary, type TraitTitles } from "@/types/traits";
import { describeSeedSkin } from "@/lib/skin/character";
import { GENERATOR_CONFIG } from "./config";
import {
  EMPTY_SPECIAL,
  decodeSeed,
  encodeSeed,
  encodeSpecialCount,
  encodeSpecialSlot,
  getEnabledSpecialSlotCount,
  getNumSpecialTraits,
  getRawSpecialSlot,
  resolveTraitIndex,
} from "./seedEngine";

/** The standard traits currently switched on. */
export const ENABLED_TRAITS: readonly StandardTraitCategory[] = STANDARD_TRAIT_CATEGORIES.filter(
  (cat) => GENERATOR_CONFIG.SEED.TRAIT_MAP[cat].enabled !== false
);

export const SPECIAL_SLOTS = getEnabledSpecialSlotCount();

export interface ResolvedTraits {
  /** Chosen position in each enabled category's list. */
  standard: Partial<Record<StandardTraitCategory, number>>;
  /** One entry per special slot; null when the slot is off. */
  special: readonly (number | null)[];
  /** The same choices by name, for the prompt and the library record. */
  titles: TraitTitles;
}

const code = (index: number): string => index.toString(36).toUpperCase().padStart(2, "0");

/** Each special slot's variant, or null. A repeat of an earlier slot counts as off. */
function resolveSpecials(seed: string, library: TraitLibrary, characterIndex: number): (number | null)[] {
  const size = library.special?.length ?? 0;
  const active = getNumSpecialTraits(seed, characterIndex);
  const taken = new Set<number>();
  return Array.from({ length: SPECIAL_SLOTS }, (_, slot) => {
    const raw = getRawSpecialSlot(seed, characterIndex, slot);
    if (slot >= active || size === 0 || raw === EMPTY_SPECIAL) return null;
    const index = resolveTraitIndex(raw, size);
    if (taken.has(index)) return null;
    taken.add(index);
    return index;
  });
}

export function resolveTraits(seed: string, library: TraitLibrary, characterIndex: number = 0): ResolvedTraits {
  const decoded = decodeSeed(seed, characterIndex);
  const standard: ResolvedTraits["standard"] = {};
  const titles: TraitTitles = {};

  for (const cat of ENABLED_TRAITS) {
    const variants = library[cat];
    if (!variants?.length) continue;
    const index = resolveTraitIndex(decoded[cat], variants.length);
    standard[cat] = index;
    titles[cat] = variants[index].title;
  }

  titles.skin = describeSeedSkin(seed, characterIndex);
  const special = resolveSpecials(seed, library, characterIndex);
  titles.special = special.flatMap((index) => (index === null ? [] : [library.special![index].title]));
  return { standard, special, titles };
}

export function withStandardTrait(seed: string, characterIndex: number, cat: StandardTraitCategory, index: number): string {
  return encodeSeed(seed, characterIndex, cat, code(index));
}

/**
 * Picks (or with `null`, clears) one special slot without touching what the others show.
 * The seed stores how many slots are in use, so a slot inside that range is switched off with EMPTY_SPECIAL.
 */
export function withSpecialTrait(seed: string, characterIndex: number, slot: number, index: number | null): string {
  const count = getNumSpecialTraits(seed, characterIndex);
  const on = Array.from(
    { length: SPECIAL_SLOTS },
    (_, i) => i < count && getRawSpecialSlot(seed, characterIndex, i) !== EMPTY_SPECIAL
  ).map((isOn, i) => (i === slot ? index !== null : isOn));

  let next = encodeSpecialSlot(seed, characterIndex, slot, index === null ? EMPTY_SPECIAL : code(index));
  // Slots that were beyond the count and stay off must read as off once the count grows.
  on.forEach((isOn, i) => {
    if (!isOn) next = encodeSpecialSlot(next, characterIndex, i, EMPTY_SPECIAL);
  });
  return encodeSpecialCount(next, characterIndex, on.lastIndexOf(true) + 1);
}

/** After a reroll: if two slots landed on the same trait, moves the unlocked one to another. */
export function replaceDuplicateSpecials(
  seed: string,
  library: TraitLibrary,
  lockedSlots: ReadonlySet<number>,
  characterIndex: number = 0,
  random: () => number = Math.random
): string {
  const size = library.special?.length ?? 0;
  const active = getNumSpecialTraits(seed, characterIndex);
  if (size <= active) return seed;

  const indexAt = (slot: number) => resolveTraitIndex(getRawSpecialSlot(seed, characterIndex, slot), size);
  const slots = Array.from({ length: active }, (_, i) => i);
  const taken = new Set(slots.filter((i) => lockedSlots.has(i)).map(indexAt));

  return slots
    .filter((i) => !lockedSlots.has(i))
    .reduce((next, slot) => {
      let index = indexAt(slot);
      if (taken.has(index)) {
        const free = Array.from({ length: size }, (_, i) => i).filter((i) => !taken.has(i));
        index = free[Math.floor(random() * free.length)];
        taken.add(index);
        return encodeSpecialSlot(next, characterIndex, slot, code(index));
      }
      taken.add(index);
      return next;
    }, seed);
}
