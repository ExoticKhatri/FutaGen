import "server-only";
import { missingKeyMessage, resolveApiKey } from "@/lib/ai/keys";
import type { AspectRatioId } from "@/lib/options/aspectRatio";
import type { AiProvider } from "@/lib/settings/providers";
import type { GenerateImageResult } from "@/types/ai";
import { DEFAULT_GEMINI_IMAGE_MODEL, requestGeminiImages } from "./gemini";
import { DEFAULT_OPENAI_IMAGE_MODEL, requestOpenAiImages } from "./openai";

/** What each provider's client is handed: a prompt that is not empty and a count within range. */
export interface ImageRequest {
  prompt: string;
  apiKey: string;
  model: string;
  count: number;
  aspectRatioId: AspectRatioId;
  /** More pixels than usual, where the ratio has a larger size. */
  large?: boolean;
}

interface ProviderSetup {
  model: string;
  request: (input: ImageRequest) => Promise<GenerateImageResult>;
}

/** Read per call, so the server's model overrides are never fixed at build time. */
const SETUPS: Record<AiProvider, () => ProviderSetup> = {
  openai: () => ({ model: process.env.OPENAI_IMAGE_MODEL || DEFAULT_OPENAI_IMAGE_MODEL, request: requestOpenAiImages }),
  gemini: () => ({ model: process.env.GEMINI_IMAGE_MODEL || DEFAULT_GEMINI_IMAGE_MODEL, request: requestGeminiImages }),
};

interface GenerateInput extends Omit<ImageRequest, "apiKey" | "model"> {
  provider: AiProvider;
  /** The key saved in the browser, if any. */
  clientApiKey: string | undefined;
}

/** Generates images from the final prompt with the chosen provider. */
export async function generateWithProvider({ provider, clientApiKey, ...input }: GenerateInput): Promise<GenerateImageResult> {
  const prompt = input.prompt.trim();
  if (!prompt) return { images: [], error: "Nothing to generate — the prompt is empty." };
  const apiKey = resolveApiKey(provider, clientApiKey);
  if (!apiKey) return { images: [], error: missingKeyMessage(provider) };
  const { model, request } = SETUPS[provider]();
  return request({ ...input, prompt, apiKey, model });
}
