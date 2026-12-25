"use server";

import { DEFAULT_ASPECT_RATIO_ID } from "@/lib/image/aspectRatio";
import { DEFAULT_GEMINI_IMAGE_MODEL, GenerateImageResult, requestGeneratedImage } from "@/lib/image/geminiImage";

/** Generates one or more images from the final (AI-enhanced) prompt via the Gemini API. */
export async function generateDemonLadyImage(
  prompt: string,
  clientApiKey?: string,
  count: number = 1,
  aspectRatioId: string = DEFAULT_ASPECT_RATIO_ID
): Promise<GenerateImageResult> {
  const apiKey = clientApiKey?.trim() || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return { images: [], error: "No Gemini API key configured. Set GEMINI_API_KEY on the server." };
  }

  return requestGeneratedImage(
    prompt,
    apiKey,
    process.env.GEMINI_IMAGE_MODEL || DEFAULT_GEMINI_IMAGE_MODEL,
    count,
    aspectRatioId
  );
}
