"use server";

import { generateWithProvider } from "@/lib/ai/image/generate";
import { isAiProvider } from "@/lib/settings/providers";
import type { GenerateImageResult } from "@/types/ai";
import { isLook, picked } from "./fields";
import { buildFemboyPrompt } from "./prompt";

/**
 * Makes one image of a look. The prompt is built here from the picked options and never taken from the
 * browser, so the adult and coverage rules are always in it. These images are not saved to the library.
 */
export async function generateFemboy(look: unknown, provider: string, clientApiKey?: string): Promise<GenerateImageResult> {
  if (!isAiProvider(provider)) return { images: [], error: "Unknown image provider." };
  if (!isLook(look)) return { images: [], error: "Unknown selection." };
  return generateWithProvider({
    provider,
    clientApiKey,
    prompt: buildFemboyPrompt(look),
    count: 1,
    aspectRatioId: picked(look, "ratio").id,
  });
}
