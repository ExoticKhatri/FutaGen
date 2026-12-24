import { enhanceImagePrompt } from "@/actions/enhance_prompt";
import { enhanceImagePromptGemini } from "@/actions/enhance_prompt_gemini";
import { generateDemonLadyImage } from "@/actions/generate_image";
import { generateDemonLadyImageOpenAI } from "@/actions/generate_image_openai";
import { EnhancePromptResult } from "@/lib/prompt/promptEnhancer";
import { GenerateImageResult } from "@/lib/image/openaiImage";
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

export async function generateImages(
  prompt: string,
  settings: AppSettings,
  aspectRatioId: string
): Promise<GenerateImageResult> {
  return settings.imageProvider === "gemini"
    ? generateDemonLadyImage(prompt, settings.geminiKey, settings.imageCount, aspectRatioId)
    : generateDemonLadyImageOpenAI(prompt, settings.openaiKey, settings.imageCount, aspectRatioId);
}
