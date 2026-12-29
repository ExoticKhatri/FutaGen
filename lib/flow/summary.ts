import type { BodyValues } from "@/lib/body/model";
import { describeBody } from "@/lib/body/prompt";
import { traitRows } from "@/lib/seed/rows";
import type { ResolvedSelection } from "@/lib/options/selection";
import type { TraitTitles } from "@/types/traits";
import type { LabelledRow } from "@/types/row";

export type SelectionGroups = readonly (readonly LabelledRow[])[];

interface SelectionInput {
  seed: string;
  selection: ResolvedSelection;
  traitTitles: TraitTitles;
  body: BodyValues;
}

/** The trait-selection phase's output: setup, body and traits as three short label/value groups. */
export function buildSelectionGroups(input: SelectionInput): SelectionGroups {
  const { background } = input.selection;
  const groups: LabelledRow[][] = [
    [
      ["Seed", input.seed],
      ["Mode", input.selection.mode.label],
      ...(background ? [["Background", background.label] as LabelledRow] : []),
      ["Framing", input.selection.framing.label],
      ["Style", input.selection.artStyle.label],
      ["Ratio", input.selection.ratio.label],
    ],
    [...describeBody(input.body)],
    traitRows(input.traitTitles),
  ];
  return groups.filter((g) => g.length > 0);
}
