import "server-only";
import { IMAGE_TIMEOUT_MS, requestAi } from "@/lib/ai/request";
import { aspectRatioById } from "@/lib/options/aspectRatio";
import type { GenerateImageResult } from "@/types/ai";
import type { ImageRequest } from "./generate";

/** Highest-quality OpenAI image generation model. */
export const DEFAULT_OPENAI_IMAGE_MODEL = "gpt-image-2.6-sunburst";

const IMAGES_URL = "https://api.openai.com/v1/images/generations";

/** Calls the OpenAI Images API once, for all the images together. */
export async function requestOpenAiImages({ prompt, apiKey, model, count, aspectRatioId, large }: ImageRequest): Promise<GenerateImageResult> {
  const { openaiSize, openaiLargeSize } = aspectRatioById(aspectRatioId);
  const { json, error } = await requestAi<{ data?: { b64_json?: string }[] }>({
    provider: "openai",
    url: IMAGES_URL,
    apiKey,
    timeoutMs: IMAGE_TIMEOUT_MS,
    body: {
      model,
      prompt,
      size: (large && openaiLargeSize) || openaiSize,
      quality: "high",
      // Left on "auto" the model sometimes returns a cut-out with a transparent background.
      background: "opaque",
      n: count,
    },
  });
  if (error !== null) return { images: [], error };

  const images = (json?.data ?? []).flatMap(({ b64_json }) => (b64_json ? [{ imageBase64: b64_json, mimeType: "image/png" }] : []));
  if (images.length === 0) return { images: [], error: "OpenAI sent no image (refused or empty)." };
  return { images, error: null };
}
