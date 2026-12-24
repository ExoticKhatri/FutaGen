import { clampImageCount } from "@/lib/settings/appSettings";
import { DEFAULT_ASPECT_RATIO_ID, getAspectRatio } from "./aspectRatio";
import { GeneratedImage, GenerateImageResult } from "./types";

export type { GeneratedImage, GenerateImageResult };

/** Latest Gemini image generation model (Nano Banana 3), called via the Interactions API. */
export const DEFAULT_GEMINI_IMAGE_MODEL = "gemini-nano-banana-3";

const INTERACTIONS_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
const API_REVISION = "2026-05-20";

interface InteractionContentBlock {
  type: string;
  data?: string;
  mime_type?: string;
}

interface InteractionStep {
  type: string;
  content?: InteractionContentBlock[];
}

interface SingleImageResult {
  image: GeneratedImage | null;
  error: string | null;
}

/** Calls the Gemini Interactions API once, producing a single image. */
async function requestSingleGeneratedImage(
  trimmedPrompt: string,
  apiKey: string,
  model: string,
  aspectRatioId: string
): Promise<SingleImageResult> {
  try {
    // "auto" has no geminiRatio — omit response_format so Gemini picks its own default.
    const geminiRatio = getAspectRatio(aspectRatioId).geminiRatio;

    const response = await fetch(INTERACTIONS_URL, {
      method: "POST",
      headers: {
        "x-goog-api-key": apiKey,
        "Content-Type": "application/json",
        "Api-Revision": API_REVISION,
      },
      body: JSON.stringify({
        model,
        input: [{ type: "text", text: trimmedPrompt }],
        // "auto" lets the model return a transparent cut-out; the background must always be a solid fill.
        // response_format is also where the ratio goes — "auto" ratio simply omits aspect_ratio.
        response_format: { background: "opaque", ...(geminiRatio ? { aspect_ratio: geminiRatio } : {}) },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Gemini image request failed (${response.status}):`, errorText);
      return { image: null, error: `Gemini request failed (${response.status}): ${errorText.slice(0, 300)}` };
    }

    const json = await response.json();
    const steps: InteractionStep[] = json?.steps ?? [];

    let imageBlock: InteractionContentBlock | undefined;
    for (const step of steps) {
      if (step?.type !== "model_output") continue;
      imageBlock = step.content?.find((c) => c?.type === "image");
      if (imageBlock) break;
    }
    // Fallback shape, in case a response exposes the last image directly.
    if (!imageBlock && json?.output_image?.data) {
      imageBlock = json.output_image;
    }

    if (!imageBlock?.data) {
      return { image: null, error: "Gemini response contained no image data (refused or text-only)." };
    }

    return { image: { imageBase64: imageBlock.data, mimeType: imageBlock.mime_type ?? "image/png" }, error: null };
  } catch (error: unknown) {
    console.error("requestSingleGeneratedImage failed:", error);
    return { image: null, error: "Failed to reach Gemini." };
  }
}

/** Calls the Gemini Interactions API to generate one or more images (one interaction per image, run in parallel). */
export async function requestGeneratedImage(
  prompt: string,
  apiKey: string,
  model: string = DEFAULT_GEMINI_IMAGE_MODEL,
  count: number = 1,
  aspectRatioId: string = DEFAULT_ASPECT_RATIO_ID
): Promise<GenerateImageResult> {
  const trimmed = prompt.trim();
  if (!trimmed) {
    return { images: [], error: "Nothing to generate — the prompt is empty." };
  }

  const clampedCount = clampImageCount(count);
  const results = await Promise.all(
    Array.from({ length: clampedCount }, () => requestSingleGeneratedImage(trimmed, apiKey, model, aspectRatioId))
  );

  const images = results.map((r) => r.image).filter((img): img is GeneratedImage => img !== null);

  if (images.length === 0) {
    return { images: [], error: results[0]?.error ?? "Gemini returned no images." };
  }

  return { images, error: null };
}
