import { useMemo } from "react";
import { buildSkinSection } from "@/lib/skin/prompt";
import { DEFAULT_ART_STYLE_ID, isArtStyleId, type ArtStyleId } from "@/lib/options/artStyles";
import { DEFAULT_FRAMING_ID, isFramingId, type FramingId } from "@/lib/options/framing";
import type { BackgroundId } from "@/lib/options/background";
import { modeById, traitsInMode, type Mode, type ModeId } from "@/lib/options/mode";
import { DEFAULT_ASPECT_RATIO_ID, isAspectRatioId, type AspectRatioId } from "@/lib/options/aspectRatio";
import type { GenerationInput } from "@/lib/flow/run";
import { buildSelectionGroups } from "@/lib/flow/summary";
import { buildImagePrompt } from "@/lib/prompt/build";
import { requirementsFrom, resolveSelection } from "@/lib/options/selection";
import { ART_STYLE_STORAGE_KEY, FRAMING_STORAGE_KEY, RATIO_STORAGE_KEY } from "@/lib/storage/keys";
import { usePersistedChoice } from "@/hooks/shared/usePersistedChoice";
import type { CharacterSeed } from "./useCharacterSeed";

/** The three picture settings and how to change them. What the mode fixes is shown in place of the user's pick. */
export interface OutputSettings {
  mode: Mode;
  framingId: FramingId;
  setFramingId: (id: FramingId) => void;
  ratioId: AspectRatioId;
  setRatioId: (id: AspectRatioId) => void;
  artStyleId: ArtStyleId;
  setArtStyleId: (id: ArtStyleId) => void;
}

/**
 * Everything the next generation will be built from: the mode, its background and the three selectors (each remembered between visits)
 * plus the character, turned into the semi prompt, the trait-selection summary and the run input.
 */
export function useGeneratorDraft(character: CharacterSeed, modeId: ModeId, backgroundId: BackgroundId) {
  const { seed, body } = character;
  const allTitles = character.traits.titles;
  const traitTitles = useMemo(() => traitsInMode(modeId, allTitles), [modeId, allTitles]);
  const skin = character.skin.skin;
  const [framingId, setFramingId] = usePersistedChoice(FRAMING_STORAGE_KEY, DEFAULT_FRAMING_ID, isFramingId);
  const [ratioId, setRatioId] = usePersistedChoice(RATIO_STORAGE_KEY, DEFAULT_ASPECT_RATIO_ID, isAspectRatioId);
  const [artStyleId, setArtStyleId] = usePersistedChoice(ART_STYLE_STORAGE_KEY, DEFAULT_ART_STYLE_ID, isArtStyleId);

  const selection = useMemo(
    () => resolveSelection({ mode: modeId, backgroundId, framingId, artStyleId, ratioId }),
    [modeId, backgroundId, framingId, artStyleId, ratioId]
  );
  const output = useMemo<OutputSettings>(
    () => ({
      mode: modeById(modeId),
      framingId: selection.framing.id,
      setFramingId,
      ratioId: selection.ratio.id,
      setRatioId,
      artStyleId,
      setArtStyleId,
    }),
    [modeId, selection, setFramingId, setRatioId, artStyleId, setArtStyleId]
  );
  const requirements = useMemo(() => requirementsFrom(selection), [selection]);
  const semiPrompt = useMemo(
    () => buildImagePrompt({ ...requirements, traitTitles, body, skinSection: buildSkinSection(skin) }),
    [requirements, traitTitles, body, skin]
  );
  const selectionGroups = useMemo(
    () => buildSelectionGroups({ seed, selection, traitTitles, body }),
    [seed, selection, traitTitles, body]
  );

  /** A snapshot of the draft, taken when Generate is pressed. */
  const buildInput = (): GenerationInput => ({ seed, semiPrompt, requirements, selection });

  return {
    output,
    semiPrompt,
    selectionGroups,
    buildInput,
  };
}
