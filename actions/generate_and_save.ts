"use server";

import { DEFAULT_ASPECT_RATIO_ID } from "@/lib/image/aspectRatio";
import type { GenerateImageResult } from "@/lib/image/types";
import { parseGenerationMeta } from "@/lib/library/validateMeta";
import { saveGeneration } from "@/lib/library/saveGeneration";
import { clampImageCount, isAiProvider } from "@/lib/settings/appSettings";
import type { SaveOutcome } from "@/types/library";
import { generateDemonLadyImage } from "./generate_image_gemini";
import { generateDemonLadyImageOpenAI } from "./generate_image_openai";

export interface GenerateAndSaveResult extends GenerateImageResult {
  save: SaveOutcome;
}

/**
 * Generates the images and saves them to the library in one server round trip, so the
 * pixels never travel back up from the browser. A save failure never discards the
 * images — they're returned either way, with the outcome alongside.
 */
export async function generateAndSaveImages(
  prompt: string,
  provider: string,
  clientApiKey: string | undefined,
  count: number,
  aspectRatioId: string = DEFAULT_ASPECT_RATIO_ID,
  meta: unknown
): Promise<GenerateAndSaveResult> {
  if (!isAiProvider(provider)) {
    return { images: [], error: "Unknown image provider.", save: { saved: 0, error: null } };
  }
  const imageCount = clampImageCount(count);

  const generated =
    provider === "gemini"
      ? await generateDemonLadyImage(prompt, clientApiKey, imageCount, aspectRatioId)
      : await generateDemonLadyImageOpenAI(prompt, clientApiKey, imageCount, aspectRatioId);
  if (generated.error || generated.images.length === 0) {
    return { ...generated, save: { saved: 0, error: null } };
  }

  const save = await saveGeneration(generated.images, parseGenerationMeta(meta));
  return { ...generated, save };
}
