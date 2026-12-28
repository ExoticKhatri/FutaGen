import { SEED_STORAGE_KEY } from "@/lib/storage/keys";
import { readStored, removeStored, writeStored } from "@/lib/storage/safeStorage";
import { SEED_LENGTH } from "./config";
import { isCompleteSeed, normalizeSeed } from "./normalize";

// Kept per browser tab, so a reload brings the character back while a new tab rolls its own.

/** The last complete seed of this tab, or null. */
export function loadSavedSeed(): string | null {
  const seed = normalizeSeed(readStored(SEED_STORAGE_KEY, "sessionStorage") ?? "", SEED_LENGTH);
  return isCompleteSeed(seed) ? seed : null;
}

/** Remembers a complete seed; one still being typed is left out. */
export function saveSeed(seed: string): void {
  if (isCompleteSeed(seed)) writeStored(SEED_STORAGE_KEY, seed, "sessionStorage");
}

export function clearSavedSeed(): void {
  removeStored(SEED_STORAGE_KEY, "sessionStorage");
}
