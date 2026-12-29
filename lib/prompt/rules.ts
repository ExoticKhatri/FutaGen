import type { FramingId } from "@/lib/options/framing";
import type { BackgroundId } from "@/lib/options/background";
import type { ModeId } from "@/lib/options/mode";
import { modePrompt } from "./modes";

/**
 * The fixed prompt rules, written once. The semi prompt, the AI enhancer's system
 * prompt and the closing "non-negotiable" block all read from here, so a rule can
 * be tuned in one place and the three stages can never disagree. What differs per mode is in modes.ts.
 */

/** Share of her body the clothing covers: a target in both directions, for every outfit. */
const CLOTHING_COVERAGE_PERCENT = 30;

const CLOTHING_RULE =
  `Her clothing covers about ${CLOTHING_COVERAGE_PERCENT} percent of her body, not less and not more, whatever the outfit is. ` +
  `The outfit she was given stays, cut to match that coverage. Fabric may extend or trail for looks, but it must not hide more of her body. ` +
  `Never add any footwear: no shoes, boots, heels, sandals, slippers, socks or stockings, even if the outfit usually comes with them. ` +
  `Any feet in frame are completely bare.`;

/** What the enhancer hears on top of the shared rule. */
const CLOTHING_DETAIL =
  `Clothing covers ${CLOTHING_COVERAGE_PERCENT}% of the body, not less and not much more. Keep it plain fabric with no straps, buckles, studs, plating, or wrapped bandages. ` +
  `Any loose hanging cloth is purely decorative, never functional coverage. NO FOOTWEAR, with no exceptions: no outfit, pose, art style or special feature ever justifies it. ` +
  `Never describe or mention her wearing any, and state in the final prompt that any feet in frame are bare.`;

type ModeAndBackground = Pick<PromptRequirements, "mode" | "backgroundId">;

/** The clothing rule every stage states: the mode's own where it dresses her itself. */
export function clothingRuleFor({ mode, backgroundId }: ModeAndBackground): string {
  return modePrompt(mode, backgroundId).clothing ?? CLOTHING_RULE;
}

/** The same rule as the enhancer needs it. */
export function enhancerClothingRule(req: ModeAndBackground): string {
  const own = modePrompt(req.mode, req.backgroundId).clothing;
  return own ? `${own} Describe each outfit briefly under its photo and never repeat one.` : `${CLOTHING_RULE} ${CLOTHING_DETAIL}`;
}

/** Framing-specific rule: what must stay fully in frame, uncropped. One entry per framing, so none can be missing. */
const CROP_RULES: Record<FramingId, string> = {
  full_body: "Nothing should be cropped.",
  close_up: "Her head, hair, and horns should not get cropped.",
  knees_up: "Her head, horns, and hair should not be cropped.",
  waist_up: "Her head, horns, and hair should not be cropped.",
};

export function cropRuleFor({ framingId, mode, backgroundId }: ModeAndBackground & Pick<PromptRequirements, "framingId">): string {
  return modePrompt(mode, backgroundId).cropRule ?? CROP_RULES[framingId];
}

export interface PromptRequirements {
  mode: ModeId;
  /** Counts only in a mode where the user picks it. */
  backgroundId: BackgroundId;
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
  const { requirement, framing, background } = modePrompt(req.mode, req.backgroundId);
  return [
    "Requirements that must all hold:",
    `- Art style: ${artStyleSentence(req)}. Everything is drawn in this style; never photorealistic unless that is the style.`,
    ...(requirement ? [`- ${requirement.name}: ${requirement.rule}`] : []),
    `- Framing: ${framing(req.framingLabel)} ${cropRuleFor(req)}`,
    `- Clothing: ${clothingRuleFor(req)}`,
    `- Background: ${background}`,
  ].join("\n");
}

/** Joins the enhanced prompt and the requirements block. */
export function withRequirements(enhancedPrompt: string, req: PromptRequirements): string {
  return `${enhancedPrompt.trim()}\n\n${buildRequirementsBlock(req)}`;
}
