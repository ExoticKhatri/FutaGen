import type { Choice } from "@/types/choice";
import { artStyleById, type ArtStyleId } from "./artStyles";
import { framingRef, type FramingId } from "./framing";
import { aspectRatioRef, type AspectRatioId } from "./aspectRatio";
import type { PromptRequirements } from "@/lib/prompt/rules";

export interface ResolvedSelection {
  framing: Choice<FramingId>;
  artStyle: Choice<ArtStyleId> & { description: string };
  ratio: Choice<AspectRatioId>;
}

/** Turns the three selector ids into the labels and style description the prompt and library need. */
export function resolveSelection(framingId: FramingId, artStyleId: ArtStyleId, ratioId: AspectRatioId): ResolvedSelection {
  const artStyle = artStyleById(artStyleId);
  return {
    framing: framingRef(framingId),
    artStyle: { id: artStyle.id, label: artStyle.label, description: artStyle.description },
    ratio: aspectRatioRef(ratioId),
  };
}

/** What the prompt must state about the selection — the shape `buildImagePrompt` and `withRequirements` take. */
export function requirementsFrom({ framing, artStyle }: ResolvedSelection): PromptRequirements {
  return {
    artStyleLabel: artStyle.label,
    artStyleDescription: artStyle.description,
    framingLabel: framing.label,
    framingId: framing.id,
  };
}
