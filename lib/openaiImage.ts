/** Highest-quality OpenAI image generation model. */
export const DEFAULT_OPENAI_IMAGE_MODEL = "gpt-image-2.6-sunburst";

const IMAGES_URL = "https://api.openai.com/v1/images/generations";

export interface GeneratedImage {
  imageBase64: string;
  mimeType: string;
}

export interface GenerateImageResult {
  images: GeneratedImage[];
  error: string | null;
}

/** Calls the OpenAI Images API to generate one or more images from a text prompt. */
export async function requestGeneratedImage(
  prompt: string,
  apiKey: string,
  model: string = DEFAULT_OPENAI_IMAGE_MODEL,
  count: number = 1
): Promise<GenerateImageResult> {
  const trimmed = prompt.trim();
  if (!trimmed) {
    return { images: [], error: "Nothing to generate — the prompt is empty." };
  }

  try {
    const response = await fetch(IMAGES_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        prompt: trimmed,
        size: "1024x1536",
        quality: "high",
        n: Math.max(1, Math.min(10, count)),
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`OpenAI image request failed (${response.status}):`, errorText);
      return { images: [], error: `OpenAI image request failed (${response.status}): ${errorText.slice(0, 300)}` };
    }

    const json = await response.json();
    const entries: { b64_json?: string }[] = json?.data ?? [];
    const images: GeneratedImage[] = entries
      .filter((entry): entry is { b64_json: string } => !!entry.b64_json)
      .map((entry) => ({ imageBase64: entry.b64_json, mimeType: "image/png" }));

    if (images.length === 0) {
      return { images: [], error: "OpenAI response contained no image data (refused or empty)." };
    }

    return { images, error: null };
  } catch (error: unknown) {
    console.error("requestGeneratedImage (OpenAI) failed:", error);
    return { images: [], error: "Failed to reach OpenAI." };
  }
}
