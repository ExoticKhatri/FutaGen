"use server";

import { DEFAULT_OPENAI_MODEL, EnhancePromptResult, requestEnhancedPrompt } from "@/lib/prompt/promptEnhancer";

/**
 * Sends the semi-generated prompt to OpenAI to produce a detailed, rule-compliant image prompt.
 *
 * @param clientApiKey - Key entered in the Settings modal (stored in the browser's localStorage).
 *   Used when this app isn't hosted with OPENAI_API_KEY set; falls back to the server env var otherwise.
 */
export async function enhanceImagePrompt(semiPrompt: string, clientApiKey?: string): Promise<EnhancePromptResult> {
  const apiKey = clientApiKey?.trim() || process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return { prompt: null, error: "No OpenAI API key configured. Add one in Settings, or set OPENAI_API_KEY on the server." };
  }

  return requestEnhancedPrompt(semiPrompt, apiKey, process.env.OPENAI_MODEL || DEFAULT_OPENAI_MODEL);
}
