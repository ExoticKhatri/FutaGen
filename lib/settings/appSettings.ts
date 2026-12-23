/** Shared view/controls panel ratio presets — used by SplitView and the Settings modal. */
export const RATIO_PRESETS = [
  { id: "25-75", left: 25 },
  { id: "35-65", left: 35 },
  { id: "50-50", left: 50 },
  { id: "65-35", left: 65 },
] as const;

export const DEFAULT_LEFT_PERCENT = 35;

export const LEFT_PERCENT_STORAGE_KEY = "futagen:split-left-percent";

/** API keys are stored encrypted (see lib/secureStorage.ts) under these keys. */
export const OPENAI_API_KEY_STORAGE_KEY = "futagen:openai_api_key";
export const GEMINI_API_KEY_STORAGE_KEY = "futagen:gemini_api_key";

/** Which provider handles each generation step — plain (unencrypted) preferences. */
export const PROMPT_PROVIDER_STORAGE_KEY = "futagen:prompt_provider";
export const IMAGE_PROVIDER_STORAGE_KEY = "futagen:image_provider";
export const IMAGE_COUNT_STORAGE_KEY = "futagen:image_count";

export type AiProvider = "openai" | "gemini";

/** The full shape of a user's persisted settings — the domain type both the
 *  settings hook and the AI service share, so neither has to import the other. */
export interface AppSettings {
  openaiKey: string;
  geminiKey: string;
  promptProvider: AiProvider;
  imageProvider: AiProvider;
  imageCount: number;
}

// GPT everywhere by default.
export const DEFAULT_PROMPT_PROVIDER: AiProvider = "openai";
export const DEFAULT_IMAGE_PROVIDER: AiProvider = "openai";

export const MIN_IMAGE_COUNT = 1;
export const MAX_IMAGE_COUNT = 10;
export const DEFAULT_IMAGE_COUNT = 1;

export function isAiProvider(value: string | null): value is AiProvider {
  return value === "openai" || value === "gemini";
}

export function clampImageCount(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_IMAGE_COUNT;
  return Math.min(MAX_IMAGE_COUNT, Math.max(MIN_IMAGE_COUNT, Math.round(value)));
}
