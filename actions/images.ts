"use server";

import { isAspectRatioId } from "@/lib/options/aspectRatio";
import { generateWithProvider } from "@/lib/ai/image/generate";
import type { GenerateImageResult } from "@/types/ai";
import { holdForUpload, uploadHeld } from "@/lib/library/server/pending";
import { parseGenerationMeta } from "@/lib/library/server/validateMeta";
import { clampImageCount } from "@/lib/settings/appSettings";
import { isAiProvider } from "@/lib/settings/providers";
import type { SaveOutcome } from "@/types/library";

export interface GenerateImagesInput {
  prompt: string;
  provider: string;
  /** The key saved in the browser's Settings; without one the server's own is used. */
  clientApiKey?: string;
  count: number;
  aspectRatioId: string;
  large?: boolean;
  /** What else the library should remember (GenerationDetails), checked here; null when the images are not to be uploaded. */
  details: unknown;
}

export interface GeneratedImages extends GenerateImageResult {
  /** Starts the upload of these images; null when there is nothing to upload. */
  uploadToken: string | null;
}

/** Generates the images and keeps them ready on the server for `uploadGeneratedImages`. */
export async function generateImagesForUpload(input: GenerateImagesInput): Promise<GeneratedImages> {
  const { provider, clientApiKey, aspectRatioId, details } = input;
  if (!isAiProvider(provider)) return { images: [], error: "Unknown image provider.", uploadToken: null };
  if (!isAspectRatioId(aspectRatioId)) return { images: [], error: "Unknown aspect ratio.", uploadToken: null };

  const prompt = input.prompt.trim();
  const count = clampImageCount(input.count);
  const generated = await generateWithProvider({ provider, prompt, clientApiKey, count, aspectRatioId, large: input.large === true });
  if (generated.error || generated.images.length === 0 || details === null) return { ...generated, uploadToken: null };

  // The prompt, provider and ratio are recorded as used here, not as the browser describes them.
  const meta = parseGenerationMeta(details, { prompt, imageProvider: provider, aspectRatioId });
  return { ...generated, uploadToken: holdForUpload(generated.images, meta) };
}

/** Saves the images behind a token to the library. */
export async function uploadGeneratedImages(token: string): Promise<SaveOutcome> {
  const outcome = await uploadHeld(token);
  return outcome ?? { saved: 0, error: "The images are no longer on the server. Check the Library: they may already be saved." };
}
