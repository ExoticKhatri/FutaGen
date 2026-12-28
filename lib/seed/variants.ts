import { TraitVariant } from "@/types/traits";

/** Turns a plain title list into full TraitVariant rows, index order preserved (so existing seeds keep decoding the same way). */
export function buildVariants(table: string, titles: readonly string[]): TraitVariant[] {
  return titles.map((title, i) => ({
    id: `${table}-${i}`,
    base10_map: i,
    base36_map: i.toString(36).toUpperCase().padStart(3, "0"),
    title,
    description: "",
  }));
}
