import type { Choice } from "@/types/choice";
import { artStyleById, type ArtStyleId } from "./artStyles";
import { framingRef, type FramingId } from "./framing";
import { backgroundRef, DEFAULT_BACKGROUND_ID, type BackgroundId } from "./background";
import { modeById, modeRef, type ModeId } from "./mode";
import { aspectRatioRef, type AspectRatioId } from "./aspectRatio";
import type { PromptRequirements } from "@/lib/prompt/rules";

/** What the user has picked, by id. */
interface PickedOptions {
  mode: ModeId;
  backgroundId: BackgroundId;
  framingId: FramingId;
  artStyleId: ArtStyleId;
  ratioId: AspectRatioId;
}

export interface ResolvedSelection {
  mode: Choice<ModeId>;
  /** Only in a mode where the user picks it. */
  background?: Choice<BackgroundId>;
  framing: Choice<FramingId>;
  artStyle: Choice<ArtStyleId> & { description: string };
  ratio: Choice<AspectRatioId>;
}

/** Turns the picked ids into the labels and style description the prompt and library need. What the mode fixes wins over the pick. */
export function resolveSelection({ mode, backgroundId, framingId, artStyleId, ratioId }: PickedOptions): ResolvedSelection {
  const { fixed } = modeById(mode);
  const artStyle = artStyleById(artStyleId);
  return {
    mode: modeRef(mode),
    background: backgroundRef(mode, backgroundId),
    framing: framingRef(fixed?.framingId ?? framingId),
    artStyle: { id: artStyle.id, label: artStyle.label, description: artStyle.description },
    ratio: aspectRatioRef(fixed?.ratioId ?? ratioId),
  };
}

/** What the prompt must state about the selection — the shape `buildImagePrompt` and `withRequirements` take. */
export function requirementsFrom({ mode, background, framing, artStyle }: ResolvedSelection): PromptRequirements {
  return {
    mode: mode.id,
    backgroundId: background?.id ?? DEFAULT_BACKGROUND_ID,
    artStyleLabel: artStyle.label,
    artStyleDescription: artStyle.description,
    framingLabel: framing.label,
    framingId: framing.id,
  };
}
