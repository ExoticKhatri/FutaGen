import { API_KEY_STORAGE_KEYS } from "@/lib/storage/keys";
import { NO_KEYS, type AiProvider } from "./providers";
import { loadEncryptedItem, saveEncryptedItem } from "@/lib/storage/secureStorage";

/** Browser-only. What to do with each provider's stored key when settings are saved. */
export type KeyChanges = Partial<Record<AiProvider, string | null>>;

/** Whether a key is stored, without decrypting it. */
function hasStoredApiKey(provider: AiProvider): boolean {
  return window.localStorage.getItem(API_KEY_STORAGE_KEYS[provider]) !== null;
}

/** Which providers have a stored key; none when the browser blocks storage. */
export function readStoredKeys(): Record<AiProvider, boolean> {
  try {
    return { openai: hasStoredApiKey("openai"), gemini: hasStoredApiKey("gemini") };
  } catch {
    return NO_KEYS;
  }
}

/**
 * Decrypts a stored key for one request. Callers keep it in a local variable only for the
 * duration of the call — it must not be put into React state. "" when none is stored,
 * null when there is one but the browser can't read it.
 */
export async function loadApiKey(provider: AiProvider): Promise<string | null> {
  try {
    const key = await loadEncryptedItem(API_KEY_STORAGE_KEYS[provider]);
    return key || (hasStoredApiKey(provider) ? null : "");
  } catch {
    return null;
  }
}

/** A string replaces the stored key (trimmed; empty removes it), null removes it, undefined leaves it alone. Throws only after every change has been tried. */
export async function applyKeyChanges(changes: KeyChanges): Promise<void> {
  const results = await Promise.allSettled(
    (Object.entries(changes) as [AiProvider, string | null | undefined][]).map(([provider, value]) =>
      value === undefined ? undefined : saveEncryptedItem(API_KEY_STORAGE_KEYS[provider], value?.trim() ?? "")
    )
  );
  const failure = results.find((result) => result.status === "rejected");
  if (failure) throw failure.reason;
}
