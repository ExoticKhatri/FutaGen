import "server-only";
import { IMAGE_TIMEOUT_MS, requestAi } from "@/lib/ai/request";
import { aspectRatioById } from "@/lib/options/aspectRatio";
import type { GeneratedImage, GenerateImageResult } from "@/types/ai";
import type { ImageRequest } from "./generate";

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

interface InteractionResponse {
  steps?: InteractionStep[];
  output_image?: InteractionContentBlock;
}

interface SingleImageResult {
  image: GeneratedImage | null;
  error: string | null;
}

function findImage(response: InteractionResponse | null): InteractionContentBlock | undefined {
  const blocks = (response?.steps ?? [])
    .filter((step) => step?.type === "model_output")
    .flatMap((step) => step.content ?? []);
  // Some responses expose the last image directly instead.
  return blocks.find((block) => block?.type === "image") ?? response?.output_image;
}

/** Calls the Gemini Interactions API once, producing a single image. */
async function requestOneImage({ prompt, apiKey, model, aspectRatioId, large }: ImageRequest): Promise<SingleImageResult> {
  // "auto" has no geminiRatio — aspect_ratio is left out so Gemini picks its own default.
  const geminiRatio = aspectRatioById(aspectRatioId).geminiRatio;

  const { json, error } = await requestAi<InteractionResponse>({
    provider: "gemini",
    url: INTERACTIONS_URL,
    apiKey,
    timeoutMs: IMAGE_TIMEOUT_MS,
    headers: { "Api-Revision": API_REVISION },
    body: {
      model,
      input: [{ type: "text", text: prompt }],
      // "auto" lets the model return a transparent cut-out; the background must always be a solid fill.
      response_format: { type: "image", background: "opaque", ...(geminiRatio ? { aspect_ratio: geminiRatio } : {}), ...(large ? { image_size: "2K" } : {}) },
    },
  });
  if (error !== null) return { image: null, error };

  const imageBlock = findImage(json);
  if (!imageBlock?.data) return { image: null, error: "Gemini sent no image (refused or text only)." };
  return { image: { imageBase64: imageBlock.data, mimeType: imageBlock.mime_type ?? "image/png" }, error: null };
}

/** Calls the Gemini Interactions API to generate one or more images (one interaction per image, run in parallel). */
export async function requestGeminiImages(input: ImageRequest): Promise<GenerateImageResult> {
  const results = await Promise.all(Array.from({ length: input.count }, () => requestOneImage(input)));
  const images = results.map((r) => r.image).filter((img): img is GeneratedImage => img !== null);

  if (images.length === 0) {
    return { images: [], error: results[0]?.error ?? "Gemini returned no images." };
  }

  const missingReason = results.find((r) => r.error !== null)?.error ?? undefined;
  return { images, error: null, missingReason };
}
