import { DELETE_PIN_STORAGE_KEY } from "@/lib/storage/keys";
import { loadEncryptedItem, saveEncryptedItem } from "@/lib/storage/secureStorage";

// The delete PIN, remembered in this browser (encrypted like the API keys) once the server has accepted it.
export async function loadDeletePin(): Promise<string> {
  try {
    return await loadEncryptedItem(DELETE_PIN_STORAGE_KEY);
  } catch {
    return "";
  }
}

/** An empty string forgets it. Blocked storage just means the PIN is asked for again. */
export async function saveDeletePin(pin: string): Promise<void> {
  try {
    await saveEncryptedItem(DELETE_PIN_STORAGE_KEY, pin);
  } catch {
    // Nothing to do: the delete itself has already been decided by the server.
  }
}
