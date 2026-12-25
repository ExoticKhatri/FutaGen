import type { BodyValues } from "@/lib/body/model";
import { describeBody } from "@/lib/body/prompt";
import { traitRows } from "@/lib/library/rows";
import type { TraitTitles } from "@/types/data";

export type SelectionGroups = readonly (readonly (readonly [label: string, value: string])[])[];

interface SelectionInput {
  seed: string;
  compositionLabel: string;
  artStyleLabel: string;
  ratioLabel: string;
  traitTitles: TraitTitles | null;
  body: BodyValues;
}

/** The trait-selection phase's output: setup, body and traits as three short label/value groups. */
export function buildSelectionGroups(input: SelectionInput): SelectionGroups {
  const groups: [string, string][][] = [
    [
      ["Seed", input.seed],
      ["Composition", input.compositionLabel],
      ["Style", input.artStyleLabel],
      ["Ratio", input.ratioLabel],
    ],
    describeBody(input.body).map(([label, value]): [string, string] => [label, value]),
    traitRows(input.traitTitles),
  ];
  return groups.filter((g) => g.length > 0);
}
