import type { AiProvider } from "@/lib/settings/providers";

/**
 * Every name this app stores something under in the browser, in one list so no two can clash.
 * Renaming one makes people lose what they saved under it.
 */

/** Encrypted (see secureStorage.ts), and never held in app state. */
export const API_KEY_STORAGE_KEYS: Record<AiProvider, string> = {
  openai: "futagen:openai_api_key",
  gemini: "futagen:gemini_api_key",
};
export const DELETE_PIN_STORAGE_KEY = "futagen:delete_pin";
/** The key the encrypted values are locked with. */
export const DEVICE_KEY_STORAGE_KEY = "futagen:device_key";

/** Plain preferences: the generation mode and its background, which provider handles each step, and how many images. */
export const MODE_STORAGE_KEY = "futagen:mode";
export const BACKGROUND_STORAGE_KEY = "futagen:background";
export const PROMPT_PROVIDER_STORAGE_KEY = "futagen:prompt_provider";
export const IMAGE_PROVIDER_STORAGE_KEY = "futagen:image_provider";
export const IMAGE_COUNT_STORAGE_KEY = "futagen:image_count";

/** The three selectors beside the seed: what the next image is framed, shaped and drawn as. */
export const FRAMING_STORAGE_KEY = "futagen:framing";
export const RATIO_STORAGE_KEY = "futagen:ratio";
export const ART_STYLE_STORAGE_KEY = "futagen:art_style";

/** The phases switched off in the Flow tab. */
export const BLOCKED_PHASES_STORAGE_KEY = "futagen:blocked_phases";
/** The current character and what reroll keeps of it; all per browser tab. */
export const SEED_STORAGE_KEY = "futagen:seed";
export const LOCKS_STORAGE_KEY = "futagen:locks";
export const SKIN_LOCKS_STORAGE_KEY = "futagen:skin_locks";
