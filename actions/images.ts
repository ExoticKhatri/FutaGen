"use server";

import { isAspectRatioId } from "@/lib/options/aspectRatio";
import { generateWithProvider } from "@/lib/ai/image/generate";
import type { GenerateImageResult } from "@/types/ai";
import { saveGeneration } from "@/lib/library/server/save";
import { parseGenerationMeta } from "@/lib/library/server/validateMeta";
import { clampImageCount } from "@/lib/settings/appSettings";
import { isAiProvider } from "@/lib/settings/providers";
import type { SaveOutcome } from "@/types/library";

export interface GenerateAndSaveInput {
  prompt: string;
  provider: string;
  /** The key saved in the browser's Settings; without one the server's own is used. */
  clientApiKey?: string;
  count: number;
  aspectRatioId: string;
  /** What else the library should remember (GenerationDetails); checked here before it is stored. */
  details: unknown;
}

export interface GenerateAndSaveResult extends GenerateImageResult {
  save: SaveOutcome;
}

const NOTHING_SAVED: SaveOutcome = { saved: 0, error: null };

/**
 * Generates the images and saves them to the library in one server round trip, so the
 * pixels never travel back up from the browser. A save failure never discards the
 * images — they're returned either way, with the outcome alongside.
 */
export async function generateAndSaveImages(input: GenerateAndSaveInput): Promise<GenerateAndSaveResult> {
  const { provider, clientApiKey, aspectRatioId, details } = input;
  if (!isAiProvider(provider)) return { images: [], error: "Unknown image provider.", save: NOTHING_SAVED };
  if (!isAspectRatioId(aspectRatioId)) return { images: [], error: "Unknown aspect ratio.", save: NOTHING_SAVED };

  const prompt = input.prompt.trim();
  const count = clampImageCount(input.count);
  const generated = await generateWithProvider({ provider, prompt, clientApiKey, count, aspectRatioId });
  if (generated.error || generated.images.length === 0) return { ...generated, save: NOTHING_SAVED };

  // The prompt, provider and ratio are recorded as used here, not as the browser describes them.
  const meta = parseGenerationMeta(details, { prompt, imageProvider: provider, aspectRatioId });
  return { ...generated, save: await saveGeneration(generated.images, meta) };
}
