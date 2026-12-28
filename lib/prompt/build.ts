import type { TraitCategory, TraitTitles } from "@/types/traits";
import { buildBodySection } from "@/lib/body/prompt";
import type { BodyValues } from "@/lib/body/model";
import { MODE_PROMPTS } from "./modes";
import { artStyleSentence, CLOTHING_RULE, cropRuleFor, type PromptRequirements } from "./rules";

/** Reads a single trait's resolved title, falling back to a bracketed placeholder when unselected. */
function traitValue(traitTitles: TraitTitles, key: TraitCategory, placeholder: string): string {
  const value = traitTitles[key];
  const display = Array.isArray(value) ? value.filter(Boolean).join(", ") : value;
  return display || placeholder;
}

interface BuildImagePromptParams extends PromptRequirements {
  traitTitles: TraitTitles;
  body: BodyValues;
  /** The SKIN section, from lib/skin. */
  skinSection: string;
}

/** Fills the fixed semi-generated prompt template with the current manual selections. */
export function buildImagePrompt({ traitTitles, body, skinSection, ...requirements }: BuildImagePromptParams): string {
  const { mode, artStyleLabel, framingLabel, framingId } = requirements;
  const { request, action, background } = MODE_PROMPTS[mode];
  const hair = traitValue(traitTitles, "hair", "[hair]");
  const horns = traitValue(traitTitles, "horns", "[horns]");
  const outfit = traitValue(traitTitles, "outfit", "[clothing]");
  const pose = traitValue(traitTitles, "pose", "[pose]");
  const special = traitValue(traitTitles, "special", "");

  const cropRule = cropRuleFor(framingId, mode);
  const artStyle = artStyleSentence(requirements);

  return `Imagine an original, highly detailed, high-resolution demon lady character in the ${artStyleLabel} art style, ${request(framingLabel)}.

ART STYLE: ${artStyle}. Draw everything strictly in this style.

Her hair should be ${hair}. Her horns should be ${horns} and she should be wearing ${outfit}.

CLOTHING: ${CLOTHING_RULE}

${action(pose)}${special ? ` She also has ${special}.` : ""}

${buildBodySection(body)}

${skinSection}

BACKGROUND: ${background}

${cropRule}`;
}
