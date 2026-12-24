import { TraitTitles } from "@/types/data";
import { buildBodySection } from "@/lib/body/prompt";
import type { BodyValues } from "@/lib/body/model";
import { TraitCategory } from "@/types/traits";

/** Composition-specific framing rule: what must stay fully in frame, uncropped. */
const CROP_RULES: Record<string, string> = {
  full_body: "Nothing should be cropped.",
  close_up: "Her head, hair, and horns should not get cropped.",
  mid_shot: "Her head, horns, and hair should not be cropped.",
  portrait: "Her head, horns, and hair should not be cropped.",
};

const DEFAULT_CROP_RULE = "Her head, horns, and hair should not be cropped.";

/** Reads a single trait's resolved title, falling back to a bracketed placeholder when unselected. */
function traitValue(traitTitles: TraitTitles | null, key: TraitCategory, placeholder: string): string {
  const value = traitTitles?.[key];
  const display = Array.isArray(value) ? value.filter(Boolean).join(", ") : value;
  return display || placeholder;
}

interface BuildImagePromptParams {
  artStyleLabel: string;
  compositionLabel: string;
  compositionId: string;
  traitTitles: TraitTitles | null;
  body: BodyValues;
}

/** Fills the fixed semi-generated prompt template with the current manual selections. */
export function buildImagePrompt({
  artStyleLabel,
  compositionLabel,
  compositionId,
  traitTitles,
  body,
}: BuildImagePromptParams): string {
  const skin = traitValue(traitTitles, "skin", "[skin colour]");
  const hair = traitValue(traitTitles, "hair", "[hair]");
  const horns = traitValue(traitTitles, "horns", "[horns]");
  const outfit = traitValue(traitTitles, "outfit", "[clothing]");
  const pose = traitValue(traitTitles, "pose", "[pose]");
  const special = traitValue(traitTitles, "special", "");

  const cropRule = CROP_RULES[compositionId] ?? DEFAULT_CROP_RULE;

  return `Imagine an original 8k ultra hd ${artStyleLabel} demon lady character, make a ${compositionLabel} image of it.

Her skin colour should be ${skin} and her hair should be ${hair}. Her horns should be ${horns} and she should be wearing ${outfit}. Make sure her outfit should be minimal and not covering more than 30 percent of her body.

She should be ${pose}.${special ? ` She also has ${special}.` : ""}

${buildBodySection(body)}

Keep the background empty white.

${cropRule}`;
}
