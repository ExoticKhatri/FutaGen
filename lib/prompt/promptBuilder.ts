import { TraitTitles } from "@/types/data";
import { buildBodySection } from "@/lib/body/prompt";
import type { BodyValues } from "@/lib/body/model";
import { TraitCategory } from "@/types/traits";
import { artStyleSentence, BACKGROUND_RULE, CLOTHING_RULE, cropRuleFor } from "./rules";

/** Reads a single trait's resolved title, falling back to a bracketed placeholder when unselected. */
function traitValue(traitTitles: TraitTitles | null, key: TraitCategory, placeholder: string): string {
  const value = traitTitles?.[key];
  const display = Array.isArray(value) ? value.filter(Boolean).join(", ") : value;
  return display || placeholder;
}

interface BuildImagePromptParams {
  artStyleLabel: string;
  artStyleDescription: string;
  compositionLabel: string;
  compositionId: string;
  traitTitles: TraitTitles | null;
  body: BodyValues;
}

/** Fills the fixed semi-generated prompt template with the current manual selections. */
export function buildImagePrompt({
  artStyleLabel,
  artStyleDescription,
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

  const cropRule = cropRuleFor(compositionId);
  const artStyle = artStyleSentence({ artStyleLabel, artStyleDescription, compositionLabel, compositionId });

  return `Imagine an original, highly detailed, high-resolution demon lady character in the ${artStyleLabel} art style, make a ${compositionLabel} image of it.

ART STYLE: ${artStyle}. Draw everything strictly in this style.

Her skin colour should be ${skin} and her hair should be ${hair}. Her horns should be ${horns} and she should be wearing ${outfit}.

CLOTHING: ${CLOTHING_RULE}

She should be ${pose}.${special ? ` She also has ${special}.` : ""}

${buildBodySection(body)}

BACKGROUND: ${BACKGROUND_RULE}

${cropRule}`;
}
