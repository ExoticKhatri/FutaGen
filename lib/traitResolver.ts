import { TraitCategory, TraitVariant } from "@/types/traits";
import { MappedTraits, TraitTitles } from "@/types/data";
import { decodeSeed, getNumSpecialTraits, resolveTraitIndex } from "@/lib/seedEngine";

export type TraitLibrary = Partial<Record<TraitCategory, TraitVariant[]>>;

export function resolveVariant(
  library: TraitLibrary,
  cat: TraitCategory,
  rawSegment: string
): TraitVariant | undefined {
  const variants = library[cat];
  if (!variants || variants.length === 0) return undefined;
  const idx = resolveTraitIndex(rawSegment, variants.length);
  return variants[idx];
}

/** Fully resolves one character's block of the seed into base36_map + title form. */
export function buildCharacterResolution(
  seed: string,
  characterIndex: number,
  library: TraitLibrary
): { traits: MappedTraits; titles: TraitTitles } {
  const rawDecoded = decodeSeed(seed, characterIndex);
  const numSpecialTraits = getNumSpecialTraits(seed, characterIndex);
  const activeVariants = [0, 1, 2]
    .slice(0, numSpecialTraits)
    .map(slotIdx => resolveVariant(library, 'special', rawDecoded.special[slotIdx] ?? '00'));

  const traits: MappedTraits = {
    body:    resolveVariant(library, 'body',   rawDecoded.body)?.base36_map   ?? '',
    eyes:    resolveVariant(library, 'eyes',   rawDecoded.eyes)?.base36_map   ?? '',
    face:    resolveVariant(library, 'face',   rawDecoded.face)?.base36_map   ?? '',
    hair:    resolveVariant(library, 'hair',   rawDecoded.hair)?.base36_map   ?? '',
    horns:   resolveVariant(library, 'horns',  rawDecoded.horns)?.base36_map  ?? '',
    mood:    resolveVariant(library, 'mood',   rawDecoded.mood)?.base36_map   ?? '',
    outfit:  resolveVariant(library, 'outfit', rawDecoded.outfit)?.base36_map ?? '',
    pose:    resolveVariant(library, 'pose',   rawDecoded.pose)?.base36_map   ?? '',
    skin:    resolveVariant(library, 'skin',   rawDecoded.skin)?.base36_map   ?? '',
    special: activeVariants.map(v => v?.base36_map ?? '').filter(Boolean),
  };

  const titles: TraitTitles = {
    body:    resolveVariant(library, 'body',   rawDecoded.body)?.title   ?? '',
    eyes:    resolveVariant(library, 'eyes',   rawDecoded.eyes)?.title   ?? '',
    face:    resolveVariant(library, 'face',   rawDecoded.face)?.title   ?? '',
    hair:    resolveVariant(library, 'hair',   rawDecoded.hair)?.title   ?? '',
    horns:   resolveVariant(library, 'horns',  rawDecoded.horns)?.title  ?? '',
    mood:    resolveVariant(library, 'mood',   rawDecoded.mood)?.title   ?? '',
    outfit:  resolveVariant(library, 'outfit', rawDecoded.outfit)?.title ?? '',
    pose:    resolveVariant(library, 'pose',   rawDecoded.pose)?.title   ?? '',
    skin:    resolveVariant(library, 'skin',   rawDecoded.skin)?.title   ?? '',
    special: activeVariants.map(v => v?.title ?? '').filter(Boolean),
  };

  return { traits, titles };
}
