import { useCallback, useState } from "react";
import { useAfterMount } from "@/hooks/shared/useAfterMount";
import { applyKeyChanges, readStoredKeys, type KeyChanges } from "@/lib/settings/apiKeys";
import { DEFAULT_SETTINGS, type AppSettings } from "@/lib/settings/appSettings";
import { NO_KEYS, type EnvKeyAvailability } from "@/lib/settings/providers";
import { readSettings, writeSettings } from "@/lib/settings/savedSettings";
import { fetchServerKeyStatus } from "@/services/settingsService";

/**
 * Loads the persisted preferences once on mount and exposes a single saveSettings call that
 * persists everything at once — the Settings modal calls it only when the user hits Save.
 *
 * The API keys never enter React state: `storedKeys` only says whether one exists, and a key is
 * decrypted by the service that makes a request (lib/settings/apiKeys.ts).
 */
export function useAppSettings() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [storedKeys, setStoredKeys] = useState(NO_KEYS);
  const [envKeys, setEnvKeys] = useState<EnvKeyAvailability>(NO_KEYS);

  const showStored = useCallback(() => {
    setSettings(readSettings());
    setStoredKeys(readStoredKeys());
  }, []);

  useAfterMount(() => {
    showStored();
    void fetchServerKeyStatus().then(setEnvKeys);
  });

  /** Throws when the browser won't store or encrypt. Part of it may be stored by then, so what is shown is read back. */
  const saveSettings = useCallback(
    async (next: AppSettings, keyChanges: KeyChanges) => {
      try {
        await applyKeyChanges(keyChanges);
        writeSettings(next);
      } finally {
        showStored();
      }
    },
    [showStored]
  );

  return { settings, saveSettings, envKeys, storedKeys };
}
