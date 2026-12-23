"use server";

import { DEFAULT_GEMINI_TEXT_MODEL, requestEnhancedPromptGemini } from "@/lib/prompt/geminiText";
import { EnhancePromptResult } from "@/lib/prompt/promptEnhancer";

/** Sends the semi-generated prompt to Gemini to produce a detailed, rule-compliant image prompt. */
export async function enhanceImagePromptGemini(semiPrompt: string, clientApiKey?: string): Promise<EnhancePromptResult> {
  const apiKey = clientApiKey?.trim() || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return { prompt: null, error: "No Gemini API key configured. Add one in Settings, or set GEMINI_API_KEY on the server." };
  }

  return requestEnhancedPromptGemini(semiPrompt, apiKey, process.env.GEMINI_MODEL || DEFAULT_GEMINI_TEXT_MODEL);
}
