import { clamp } from "@/utils/math";
import { DEFAULT_BACKGROUND_ID, type BackgroundId } from "@/lib/options/background";
import { DEFAULT_MODE_ID, type ModeId } from "@/lib/options/mode";
import type { AiProvider } from "./providers";

/**
 * The user's persisted preferences. Deliberately holds no secrets: the API keys are
 * read from encrypted storage only at the moment a request needs one (see apiKeys.ts).
 */
export interface AppSettings {
  mode: ModeId;
  /** Kept while another mode is on, used only where the mode lets the user pick. */
  background: BackgroundId;
  promptProvider: AiProvider;
  imageProvider: AiProvider;
  imageCount: number;
}

export const MIN_IMAGE_COUNT = 1;
export const MAX_IMAGE_COUNT = 10;
const DEFAULT_IMAGE_COUNT = 1;

/** Simple pictures, GPT everywhere by default. */
export const DEFAULT_SETTINGS: AppSettings = {
  mode: DEFAULT_MODE_ID,
  background: DEFAULT_BACKGROUND_ID,
  promptProvider: "openai",
  imageProvider: "openai",
  imageCount: DEFAULT_IMAGE_COUNT,
};

export function clampImageCount(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_IMAGE_COUNT;
  return clamp(Math.round(value), MIN_IMAGE_COUNT, MAX_IMAGE_COUNT);
}
