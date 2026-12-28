import { BODY_CONTROLS, type BodyControl } from "@/lib/body/model";
import { LOCKS_STORAGE_KEY } from "@/lib/storage/keys";
import { readStoredJson, writeStored } from "@/lib/storage/safeStorage";
import type { StandardTraitCategory } from "@/types/traits";
import type { RerollLocks } from "./reroll";
import { ENABLED_TRAITS, SPECIAL_SLOTS } from "./traits";

// The locks belong to the saved seed, so they are kept the same way: per browser tab.

interface SavedLocks {
  cats: StandardTraitCategory[];
  specialSlots: number[];
  body: BodyControl[];
}

const SLOTS = Array.from({ length: SPECIAL_SLOTS }, (_, slot) => slot);

/** The entries of `allowed` that a stored list names; storage can hold anything, so nothing else gets through. */
const pick = <T>(allowed: readonly T[], stored: unknown): T[] =>
  Array.isArray(stored) ? allowed.filter((value) => stored.includes(value)) : [];

export function loadSavedLocks(): SavedLocks {
  const stored = (readStoredJson(LOCKS_STORAGE_KEY, "sessionStorage") ?? {}) as Partial<Record<keyof SavedLocks, unknown>>;
  return {
    cats: pick(ENABLED_TRAITS, stored.cats),
    specialSlots: pick(SLOTS, stored.specialSlots),
    body: pick(BODY_CONTROLS, stored.body),
  };
}

export function saveLocks({ cats, specialSlots, body }: RerollLocks): void {
  const locks: SavedLocks = { cats: [...cats], specialSlots: [...specialSlots], body: [...body] };
  writeStored(LOCKS_STORAGE_KEY, JSON.stringify(locks), "sessionStorage");
}
