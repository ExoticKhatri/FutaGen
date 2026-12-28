import { SKIN_LOCKS_STORAGE_KEY } from "@/lib/storage/keys";
import { readStoredJson, writeStored } from "@/lib/storage/safeStorage";
import { SKIN_CONTROLS, type SkinControl } from "./roll";

export function loadSkinLocks(): SkinControl[] {
  const stored = readStoredJson(SKIN_LOCKS_STORAGE_KEY, "sessionStorage");
  return Array.isArray(stored) ? SKIN_CONTROLS.filter((control) => stored.includes(control)) : [];
}

export const saveSkinLocks = (locks: ReadonlySet<SkinControl>): void =>
  writeStored(SKIN_LOCKS_STORAGE_KEY, JSON.stringify([...locks]), "sessionStorage");
