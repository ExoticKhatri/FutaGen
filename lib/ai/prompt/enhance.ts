import "server-only";
import { missingKeyMessage, resolveApiKey } from "@/lib/ai/keys";
import type { BackgroundId } from "@/lib/options/background";
import type { ModeId } from "@/lib/options/mode";
import type { AiProvider } from "@/lib/settings/providers";
import type { EnhancePromptResult } from "@/types/ai";
import { DEFAULT_GEMINI_TEXT_MODEL, requestGeminiPrompt } from "./gemini";
import { DEFAULT_OPENAI_TEXT_MODEL, requestOpenAiPrompt } from "./openai";
import { enhancerSystemPrompt } from "./systemPrompt";

/** What each provider's client is handed; the semi prompt is never empty. */
export interface PromptRequest {
  /** The enhancer's rules for the current mode. */
  systemPrompt: string;
  semiPrompt: string;
  apiKey: string;
  model: string;
}

interface ProviderSetup {
  model: string;
  request: (input: PromptRequest) => Promise<EnhancePromptResult>;
}

/** Read per call, so the server's model overrides are never fixed at build time. */
const SETUPS: Record<AiProvider, () => ProviderSetup> = {
  openai: () => ({ model: process.env.OPENAI_MODEL || DEFAULT_OPENAI_TEXT_MODEL, request: requestOpenAiPrompt }),
  gemini: () => ({ model: process.env.GEMINI_MODEL || DEFAULT_GEMINI_TEXT_MODEL, request: requestGeminiPrompt }),
};

/** Turns the semi prompt into a detailed, rule-following image prompt with the chosen provider. */
export async function enhanceWithProvider(
  provider: AiProvider,
  rawSemiPrompt: string,
  mode: ModeId,
  backgroundId: BackgroundId,
  clientApiKey: string | undefined
): Promise<EnhancePromptResult> {
  const semiPrompt = rawSemiPrompt.trim();
  if (!semiPrompt) return { prompt: null, error: "Nothing to enhance yet — select some traits first." };
  const apiKey = resolveApiKey(provider, clientApiKey);
  if (!apiKey) return { prompt: null, error: missingKeyMessage(provider) };
  const { model, request } = SETUPS[provider]();
  return request({ systemPrompt: enhancerSystemPrompt(mode, backgroundId), semiPrompt, apiKey, model });
}
