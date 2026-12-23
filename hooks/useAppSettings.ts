"use client";

import { useCallback, useEffect, useState } from "react";
import { loadEncryptedItem, saveEncryptedItem } from "@/lib/settings/secureStorage";
import { checkEnvKeyAvailability, EnvKeyAvailability } from "@/actions/check_env_keys";
import {
  AppSettings,
  DEFAULT_IMAGE_COUNT,
  DEFAULT_IMAGE_PROVIDER,
  DEFAULT_PROMPT_PROVIDER,
  GEMINI_API_KEY_STORAGE_KEY,
  IMAGE_COUNT_STORAGE_KEY,
  IMAGE_PROVIDER_STORAGE_KEY,
  OPENAI_API_KEY_STORAGE_KEY,
  PROMPT_PROVIDER_STORAGE_KEY,
  clampImageCount,
  isAiProvider,
} from "@/lib/settings/appSettings";

// Re-exported so existing imports of `AppSettings` from this hook keep working —
// the type itself now lives in lib/settings/appSettings.ts (see services/aiService.ts).
export type { AppSettings };

const INITIAL_SETTINGS: AppSettings = {
  openaiKey: "",
  geminiKey: "",
  promptProvider: DEFAULT_PROMPT_PROVIDER,
  imageProvider: DEFAULT_IMAGE_PROVIDER,
  imageCount: DEFAULT_IMAGE_COUNT,
};

/**
 * Loads persisted settings once on mount (API keys are decrypted from
 * localStorage; see lib/secureStorage.ts) and exposes a single saveSettings
 * call that encrypts and persists everything at once — the Settings modal
 * calls it only when the user hits its Save button.
 */
const INITIAL_ENV_KEYS: EnvKeyAvailability = { openai: false, gemini: false };

export function useAppSettings() {
  const [settings, setSettings] = useState<AppSettings>(INITIAL_SETTINGS);
  const [envKeys, setEnvKeys] = useState<EnvKeyAvailability>(INITIAL_ENV_KEYS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const [openaiKey, geminiKey, envAvailability] = await Promise.all([
        loadEncryptedItem(OPENAI_API_KEY_STORAGE_KEY),
        loadEncryptedItem(GEMINI_API_KEY_STORAGE_KEY),
        checkEnvKeyAvailability(),
      ]);

      if (!cancelled) setEnvKeys(envAvailability);

      const storedPromptProvider = window.localStorage.getItem(PROMPT_PROVIDER_STORAGE_KEY);
      const storedImageProvider = window.localStorage.getItem(IMAGE_PROVIDER_STORAGE_KEY);
      const storedImageCount = Number(window.localStorage.getItem(IMAGE_COUNT_STORAGE_KEY));

      if (cancelled) return;

      setSettings({
        openaiKey,
        geminiKey,
        promptProvider: isAiProvider(storedPromptProvider) ? storedPromptProvider : DEFAULT_PROMPT_PROVIDER,
        imageProvider: isAiProvider(storedImageProvider) ? storedImageProvider : DEFAULT_IMAGE_PROVIDER,
        imageCount: storedImageCount ? clampImageCount(storedImageCount) : DEFAULT_IMAGE_COUNT,
      });
      setLoaded(true);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const saveSettings = useCallback(async (next: AppSettings) => {
    setSettings(next);
    window.localStorage.setItem(PROMPT_PROVIDER_STORAGE_KEY, next.promptProvider);
    window.localStorage.setItem(IMAGE_PROVIDER_STORAGE_KEY, next.imageProvider);
    window.localStorage.setItem(IMAGE_COUNT_STORAGE_KEY, String(next.imageCount));
    await Promise.all([
      saveEncryptedItem(OPENAI_API_KEY_STORAGE_KEY, next.openaiKey),
      saveEncryptedItem(GEMINI_API_KEY_STORAGE_KEY, next.geminiKey),
    ]);
  }, []);

  return { settings, loaded, saveSettings, envKeys };
}
