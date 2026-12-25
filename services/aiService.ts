import { enhanceImagePrompt } from "@/actions/enhance_prompt_openai";
import { enhanceImagePromptGemini } from "@/actions/enhance_prompt_gemini";
import { generateAndSaveImages, type GenerateAndSaveResult } from "@/actions/generate_and_save";
import { EnhancePromptResult } from "@/lib/prompt/promptEnhancer";
import type { GenerationMeta } from "@/types/library";
import { AppSettings } from "@/lib/settings/appSettings";

/**
 * Single entry point for every AI call the app makes. Components call these
 * instead of importing actions/* directly, so provider selection (OpenAI vs
 * Gemini) lives here once instead of being duplicated at every call site.
 */

export async function generatePrompt(semiPrompt: string, settings: AppSettings): Promise<EnhancePromptResult> {
  return settings.promptProvider === "gemini"
    ? enhanceImagePromptGemini(semiPrompt, settings.geminiKey)
    : enhanceImagePrompt(semiPrompt, settings.openaiKey);
}

/**
 * Generates the images and saves each one — with the details in `meta` — to the library.
 * Saving happens server-side in the same round trip; the images come back either way.
 */
export async function generateImages(
  prompt: string,
  settings: AppSettings,
  aspectRatioId: string,
  meta: GenerationMeta
): Promise<GenerateAndSaveResult> {
  const apiKey = settings.imageProvider === "gemini" ? settings.geminiKey : settings.openaiKey;
  return generateAndSaveImages(prompt, settings.imageProvider, apiKey, settings.imageCount, aspectRatioId, meta);
}
