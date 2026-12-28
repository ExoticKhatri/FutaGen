"use server";

import { enhanceWithProvider } from "@/lib/ai/prompt/enhance";
import type { EnhancePromptResult } from "@/types/ai";
import { isModeId } from "@/lib/options/mode";
import { isAiProvider } from "@/lib/settings/providers";

/**
 * Sends the semi prompt to the chosen provider to produce a detailed, rule-compliant image prompt.
 *
 * @param clientApiKey - The key saved in the browser's Settings; without one the server's own is used.
 */
export async function enhancePrompt(
  provider: string,
  semiPrompt: string,
  mode: string,
  clientApiKey?: string
): Promise<EnhancePromptResult> {
  if (!isAiProvider(provider)) return { prompt: null, error: "Unknown prompt provider." };
  if (!isModeId(mode)) return { prompt: null, error: "Unknown generation mode." };
  return enhanceWithProvider(provider, semiPrompt, mode, clientApiKey);
}
