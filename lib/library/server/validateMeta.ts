import "server-only";
import { TRAIT_LIBRARY } from "@/data/demonlady";
import { describeBody } from "@/lib/body/prompt";
import { artStyleRef, isArtStyleId } from "@/lib/options/artStyles";
import { aspectRatioRef, type AspectRatioId } from "@/lib/options/aspectRatio";
import { framingRef, isFramingId } from "@/lib/options/framing";
import { backgroundRef, isBackgroundId } from "@/lib/options/background";
import { isModeId, modeById, modeRef, traitsInMode } from "@/lib/options/mode";
import { CHARACTER_INDEX, SEED_LENGTH } from "@/lib/seed/config";
import { isCompleteSeed, normalizeSeed } from "@/lib/seed/normalize";
import { readBody } from "@/lib/seed/seedEngine";
import { resolveTraits } from "@/lib/seed/traits";
import { isAiProvider, type AiProvider } from "@/lib/settings/providers";
import type { GenerationMeta } from "@/types/library";
import { isObject } from "@/utils/guards";

/** Storage limit only: a longer semi prompt is still generated from, just not saved. */
const MAX_PROMPT = 20_000;

/** What the server itself used for a generation; never taken from the browser's description of it. */
export interface UsedForGeneration {
  prompt: string;
  imageProvider: AiProvider;
  aspectRatioId: AspectRatioId;
}

const isSeed = (value: unknown): value is string =>
  typeof value === "string" && isCompleteSeed(value) && normalizeSeed(value, SEED_LENGTH) === value;

/**
 * The complete metadata to store, or null when the browser's part of it is not valid. The browser only names
 * its choices; traits, body and labels are worked out here, so nothing made up or huge can reach storage.
 */
export function parseGenerationMeta(input: unknown, used: UsedForGeneration): GenerationMeta | null {
  if (!isObject(input)) return null;
  const { seed, mode, background, framingId, artStyleId, semiPrompt, promptProvider } = input;
  if (!isSeed(seed) || !isModeId(mode) || !isFramingId(framingId) || !isArtStyleId(artStyleId) || !isAiProvider(promptProvider)) return null;
  if (modeById(mode).picksBackground && !isBackgroundId(background)) return null;
  if (typeof semiPrompt !== "string" || semiPrompt.length > MAX_PROMPT) return null;

  const values = readBody(seed, CHARACTER_INDEX);
  return {
    seed,
    mode: modeRef(mode),
    background: isBackgroundId(background) ? backgroundRef(mode, background) : undefined,
    framing: framingRef(framingId),
    artStyle: artStyleRef(artStyleId),
    ratio: aspectRatioRef(used.aspectRatioId),
    traits: traitsInMode(mode, resolveTraits(seed, TRAIT_LIBRARY, CHARACTER_INDEX).titles),
    body: { values, summary: describeBody(values) },
    semiPrompt,
    prompt: used.prompt,
    promptEnhanced: used.prompt !== semiPrompt.trim(),
    promptProvider,
    imageProvider: used.imageProvider,
  };
}
