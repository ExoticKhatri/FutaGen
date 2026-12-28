import { TraitVariant } from "@/types/traits";

/**
 * Turns a plain title list into full TraitVariant rows, in list order. A seed picks a variant as
 * `number % list length`, so adding titles changes what some already-saved seeds decode to.
 */
export function buildVariants(titles: readonly string[]): TraitVariant[] {
  return titles.map((title, i) => ({
    code: i.toString(36).toUpperCase().padStart(2, "0"),
    title,
  }));
}
