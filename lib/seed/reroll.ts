import type { BodyControl } from "@/lib/body/model";
import { rollBody } from "@/lib/body/roll";
import type { StandardTraitCategory } from "@/types/traits";
import { CHARACTER_COUNT, CHARACTER_INDEX } from "./active";
import {
  decodeSeed,
  encodeSeed,
  encodeSpecialCount,
  encodeSpecialSlot,
  getNumSpecialTraits,
  getRawSpecialSlot,
  readBody,
  writeBody,
} from "./seedEngine";
import { generateRandomSeed } from "./seedGen";

export interface RerollLocks {
  cats: ReadonlySet<StandardTraitCategory>;
  specialSlots: ReadonlySet<number>;
  body: ReadonlySet<BodyControl>;
}

/**
 * Builds a fresh random seed, then writes each locked trait's current segment back onto it,
 * so locked traits survive a reroll. Only the character at CHARACTER_INDEX is edited.
 */
export function buildRerollSeed(seed: string, locks: RerollLocks): string {
  let next = generateRandomSeed(CHARACTER_COUNT);

  // A fresh seed already carries a freshly rolled body; only re-roll it when
  // some body controls are locked, so those keep their current values.
  if (locks.body.size > 0) {
    next = writeBody(next, CHARACTER_INDEX, rollBody(readBody(seed, CHARACTER_INDEX), locks.body));
  }

  const decoded = decodeSeed(seed, CHARACTER_INDEX);
  locks.cats.forEach((cat) => {
    const rawSegment = decoded[cat];
    if (rawSegment) next = encodeSeed(next, CHARACTER_INDEX, cat, rawSegment);
  });

  if (locks.specialSlots.size > 0) {
    locks.specialSlots.forEach((slotIndex) => {
      next = encodeSpecialSlot(next, CHARACTER_INDEX, slotIndex, getRawSpecialSlot(seed, CHARACTER_INDEX, slotIndex));
    });
    const maxLockedSlot = Math.max(...locks.specialSlots);
    const requiredCount = Math.max(getNumSpecialTraits(next, CHARACTER_INDEX), maxLockedSlot + 1);
    next = encodeSpecialCount(next, CHARACTER_INDEX, requiredCount);
  }

  return next;
}
