import { clamp } from "@/utils/math";
import type { AiProvider } from "./providers";

/**
 * The user's persisted preferences. Deliberately holds no secrets: the API keys are
 * read from encrypted storage only at the moment a request needs one (see apiKeys.ts).
 */
export interface AppSettings {
  promptProvider: AiProvider;
  imageProvider: AiProvider;
  imageCount: number;
}

export const MIN_IMAGE_COUNT = 1;
export const MAX_IMAGE_COUNT = 10;
const DEFAULT_IMAGE_COUNT = 1;

/** GPT everywhere by default. */
export const DEFAULT_SETTINGS: AppSettings = {
  promptProvider: "openai",
  imageProvider: "openai",
  imageCount: DEFAULT_IMAGE_COUNT,
};

export function clampImageCount(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_IMAGE_COUNT;
  return clamp(Math.round(value), MIN_IMAGE_COUNT, MAX_IMAGE_COUNT);
}
