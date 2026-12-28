import type { FramingId } from "@/lib/options/framing";

/**
 * The fixed prompt rules, written once. The semi prompt, the AI enhancer's system
 * prompt and the closing "non-negotiable" block all read from here, so a rule can
 * be tuned in one place and the three stages can never disagree.
 */

/** Share of her body the clothing covers: a target in both directions, for every outfit. */
export const CLOTHING_COVERAGE_PERCENT = 30;

export const CLOTHING_RULE =
  `Her clothing covers about ${CLOTHING_COVERAGE_PERCENT} percent of her body, not less and not more, whatever the outfit is. ` +
  `The outfit she was given stays, cut to match that coverage. Fabric may extend or trail for looks, but it must not hide more of her body. ` +
  `Never add any footwear: no shoes, boots, heels, sandals, slippers, socks or stockings, even if the outfit usually comes with them. ` +
  `Any feet in frame are completely bare.`;

/** Fully opaque and flat — a transparent or cut-out look is the failure this prevents. */
export const BACKGROUND_RULE =
  "The background is a flat, solid, fully opaque pure white (#FFFFFF) filling the whole frame. Never transparent or cut-out, " +
  "with no texture, gradient, floor, shadow, glow or props.";

/** Framing-specific rule: what must stay fully in frame, uncropped. One entry per framing, so none can be missing. */
const CROP_RULES: Record<FramingId, string> = {
  full_body: "Nothing should be cropped.",
  close_up: "Her head, hair, and horns should not get cropped.",
  knees_up: "Her head, horns, and hair should not be cropped.",
  waist_up: "Her head, horns, and hair should not be cropped.",
};

export function cropRuleFor(framingId: FramingId): string {
  return CROP_RULES[framingId];
}

export interface PromptRequirements {
  artStyleLabel: string;
  artStyleDescription: string;
  framingLabel: string;
  framingId: FramingId;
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
function buildRequirementsBlock(req: PromptRequirements): string {
  return [
    "Requirements that must all hold:",
    `- Art style: ${artStyleSentence(req)}. Everything is drawn in this style; never photorealistic unless that is the style.`,
    `- Framing: a ${req.framingLabel} image. ${cropRuleFor(req.framingId)}`,
    `- Clothing: ${CLOTHING_RULE}`,
    `- Background: ${BACKGROUND_RULE}`,
  ].join("\n");
}

/** Joins the enhanced prompt and the requirements block. */
export function withRequirements(enhancedPrompt: string, req: PromptRequirements): string {
  return `${enhancedPrompt.trim()}\n\n${buildRequirementsBlock(req)}`;
}
