"use server";

import { DEFAULT_ASPECT_RATIO_ID } from "@/lib/image/aspectRatio";
import { DEFAULT_OPENAI_IMAGE_MODEL, GenerateImageResult, requestGeneratedImage } from "@/lib/image/openaiImage";

/** Generates one or more images from the final (AI-enhanced) prompt via the OpenAI Images API. */
export async function generateDemonLadyImageOpenAI(
  prompt: string,
  clientApiKey?: string,
  count: number = 1,
  aspectRatioId: string = DEFAULT_ASPECT_RATIO_ID
): Promise<GenerateImageResult> {
  const apiKey = clientApiKey?.trim() || process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return { images: [], error: "No OpenAI API key configured. Set OPENAI_API_KEY on the server." };
  }

  return requestGeneratedImage(
    prompt,
    apiKey,
    process.env.OPENAI_IMAGE_MODEL || DEFAULT_OPENAI_IMAGE_MODEL,
    count,
    aspectRatioId
  );
}
