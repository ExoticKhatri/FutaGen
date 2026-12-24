/**
 * The fixed prompt rules, written once. The semi prompt, the AI enhancer's system
 * prompt and the closing "non-negotiable" block all read from here, so a rule can
 * be tuned in one place and the three stages can never disagree.
 */

/** Share of her body the clothing must cover (a floor, not a cap — models under-dress without one). */
export const CLOTHING_COVERAGE_PERCENT = 20;

export const CLOTHING_RULE =
  `Her clothing covers about ${CLOTHING_COVERAGE_PERCENT} percent of her body, never less: a top that fully covers her chest and a bottom ` +
  `(shorts, a short skirt or high-cut briefs) that fully covers her hips and reaches the upper thighs, in plain fabric. ` +
  `The outfit she was given stays, with any extra plain fabric needed to reach that coverage. Her midriff, arms and lower legs may stay bare.`;

/** Fully opaque and flat — a transparent or cut-out look is the failure this prevents. */
export const BACKGROUND_RULE =
  "The background is a flat, solid, fully opaque pure white (#FFFFFF) filling the whole frame. Never transparent or cut-out, " +
  "with no texture, gradient, floor, shadow, glow or props.";

/** Composition-specific framing rule: what must stay fully in frame, uncropped. */
const CROP_RULES: Record<string, string> = {
  full_body: "Nothing should be cropped.",
  close_up: "Her head, hair, and horns should not get cropped.",
  mid_shot: "Her head, horns, and hair should not be cropped.",
  portrait: "Her head, horns, and hair should not be cropped.",
};

const DEFAULT_CROP_RULE = "Her head, horns, and hair should not be cropped.";

export function cropRuleFor(compositionId: string): string {
  return CROP_RULES[compositionId] ?? DEFAULT_CROP_RULE;
}

export interface PromptRequirements {
  artStyleLabel: string;
  artStyleDescription: string;
  compositionLabel: string;
  compositionId: string;
}

/** The art style as the model needs it: its name plus what it actually looks like. */
export function artStyleSentence({ artStyleLabel, artStyleDescription }: PromptRequirements): string {
  // Descriptions end in a full stop; callers add their own punctuation.
  return `${artStyleLabel} — ${artStyleDescription.trim().replace(/[.\s]+$/, "")}`;
}

/**
 * Appended to the AI-enhanced prompt in code. The enhancer is told to keep these,
 * but a rewrite can still drop them, so the rules that matter most are restated verbatim.
 */
export function buildRequirementsBlock(req: PromptRequirements): string {
  return [
    "Requirements that must all hold:",
    `- Art style: ${artStyleSentence(req)}. Everything is drawn in this style; never photorealistic unless that is the style.`,
    `- Framing: a ${req.compositionLabel} image. ${cropRuleFor(req.compositionId)}`,
    `- Clothing: ${CLOTHING_RULE}`,
    `- Background: ${BACKGROUND_RULE}`,
  ].join("\n");
}

/** Joins the enhanced prompt and the requirements block. */
export function withRequirements(enhancedPrompt: string, req: PromptRequirements): string {
  return `${enhancedPrompt.trim()}\n\n${buildRequirementsBlock(req)}`;
}
