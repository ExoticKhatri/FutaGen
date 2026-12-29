import { isBackgroundId } from "@/lib/options/background";
import { isModeId } from "@/lib/options/mode";
import { BACKGROUND_STORAGE_KEY, IMAGE_COUNT_STORAGE_KEY, IMAGE_PROVIDER_STORAGE_KEY, MODE_STORAGE_KEY, PROMPT_PROVIDER_STORAGE_KEY } from "@/lib/storage/keys";
import { readStored } from "@/lib/storage/safeStorage";
import { clampImageCount, DEFAULT_SETTINGS, type AppSettings } from "./appSettings";
import { isAiProvider } from "./providers";

/** The preferences this browser remembers; anything missing or not valid falls back to its default. */
export function readSettings(): AppSettings {
  const mode = readStored(MODE_STORAGE_KEY);
  const background = readStored(BACKGROUND_STORAGE_KEY);
  const promptProvider = readStored(PROMPT_PROVIDER_STORAGE_KEY);
  const imageProvider = readStored(IMAGE_PROVIDER_STORAGE_KEY);
  const imageCount = Number(readStored(IMAGE_COUNT_STORAGE_KEY));
  return {
    mode: isModeId(mode) ? mode : DEFAULT_SETTINGS.mode,
    background: isBackgroundId(background) ? background : DEFAULT_SETTINGS.background,
    promptProvider: isAiProvider(promptProvider) ? promptProvider : DEFAULT_SETTINGS.promptProvider,
    imageProvider: isAiProvider(imageProvider) ? imageProvider : DEFAULT_SETTINGS.imageProvider,
    imageCount: imageCount ? clampImageCount(imageCount) : DEFAULT_SETTINGS.imageCount,
  };
}

/** Throws when the browser won't store them: the user pressed Save, so a failure has to be shown. */
export function writeSettings(settings: AppSettings): void {
  window.localStorage.setItem(MODE_STORAGE_KEY, settings.mode);
  window.localStorage.setItem(BACKGROUND_STORAGE_KEY, settings.background);
  window.localStorage.setItem(PROMPT_PROVIDER_STORAGE_KEY, settings.promptProvider);
  window.localStorage.setItem(IMAGE_PROVIDER_STORAGE_KEY, settings.imageProvider);
  window.localStorage.setItem(IMAGE_COUNT_STORAGE_KEY, String(settings.imageCount));
}
