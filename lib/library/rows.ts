import type { TraitTitles } from "@/types/data";

/** One [category, title] row per selected trait; list traits (special) are joined, empty ones dropped. */
export function traitRows(titles: TraitTitles | null | undefined): [string, string][] {
  return Object.entries(titles ?? {}).flatMap(([category, value]) => {
    const text = Array.isArray(value) ? value.filter(Boolean).join(", ") : value;
    return text ? [[category, text] as [string, string]] : [];
  });
}
