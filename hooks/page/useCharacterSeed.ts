import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TRAIT_LIBRARY } from "@/data/demonlady";
import { useSkin } from "./useSkin";
import { deriveMetrics, type BodyControl, type BodyValues } from "@/lib/body/model";
import { CHARACTER_INDEX, SEED_LENGTH } from "@/lib/seed/config";
import { normalizeSeed } from "@/lib/seed/normalize";
import { buildRerollSeed } from "@/lib/seed/reroll";
import { loadSavedLocks, saveLocks } from "@/lib/seed/savedLocks";
import { loadSavedSeed, saveSeed } from "@/lib/seed/savedSeed";
import { readBody, writeBody } from "@/lib/seed/seedEngine";
import { resolveTraits, withSpecialTrait, withStandardTrait } from "@/lib/seed/traits";
import type { StandardTraitCategory } from "@/types/traits";
import { useStableCallback } from "@/hooks/shared/useStableCallback";
import { useToggleSet } from "@/hooks/shared/useToggleSet";

/**
 * The character: its seed, the body, skin and traits decoded from that seed, and the locks that reroll
 * respects. Everything but the locks is derived from the seed. Seed and locks are kept for this
 * browser tab, so a reload or a crash doesn't lose the character.
 */
export function useCharacterSeed() {
  const [seed, setRawSeed] = useState("");
  /**
   * The only way a seed enters state, so it is always in the one canonical form. A change reads the latest
   * seed inside the update, so the callbacks below never change and memoised controls stay still.
   */
  const updateSeed = useCallback(
    (change: (seed: string) => string) => setRawSeed((prev) => normalizeSeed(change(prev), SEED_LENGTH)),
    []
  );
  const setSeed = useCallback((next: string) => updateSeed(() => next), [updateSeed]);
  const [lockedCats, toggleCatLock, lockCats] = useToggleSet<StandardTraitCategory>();
  const [lockedSpecialSlots, toggleSpecialLock, lockSpecials] = useToggleSet<number>();
  const [lockedBody, toggleBodyLock, lockBody] = useToggleSet<BodyControl>();

  const body = useMemo(() => readBody(seed, CHARACTER_INDEX), [seed]);
  const bodyMetrics = useMemo(() => deriveMetrics(body), [body]);
  const traits = useMemo(() => resolveTraits(seed, TRAIT_LIBRARY, CHARACTER_INDEX), [seed]);

  const skin = useSkin(seed, updateSeed);

  const changeBody = useCallback(
    (patch: Partial<BodyValues>) =>
      updateSeed((prev) => writeBody(prev, CHARACTER_INDEX, { ...readBody(prev, CHARACTER_INDEX), ...patch })),
    [updateSeed]
  );

  const changeTrait = useCallback(
    (cat: StandardTraitCategory, index: number) =>
      updateSeed((prev) => withStandardTrait(prev, CHARACTER_INDEX, cat, index)),
    [updateSeed]
  );

  const changeSpecial = useCallback(
    (slot: number, index: number | null) =>
      updateSeed((prev) => withSpecialTrait(prev, CHARACTER_INDEX, slot, index)),
    [updateSeed]
  );

  /** A new random seed that keeps whatever is locked. */
  const reroll = useStableCallback(() => {
    const next = buildRerollSeed(seed, { cats: lockedCats, specialSlots: lockedSpecialSlots, body: lockedBody });
    setSeed(skin.rollInto(next));
  });

  /** The character this tab had before a reload, with its locks, or a new one. */
  const start = useStableCallback(() => {
    const saved = loadSavedSeed();
    if (!saved) return reroll();
    setSeed(saved);
    const locks = loadSavedLocks();
    lockCats(locks.cats);
    lockSpecials(locks.specialSlots);
    lockBody(locks.body);
  });

  // The first seed is set once after mount (it is random or stored, so it cannot be part of the server render).
  // The ref makes StrictMode's repeated effect run a no-op instead of rolling twice.
  const rolledFirstSeed = useRef(false);
  useEffect(() => {
    if (rolledFirstSeed.current) return;
    rolledFirstSeed.current = true;
    start();
  }, [start]);

  // After the effect above, which has to read what is stored before this replaces it.
  useEffect(() => saveSeed(seed), [seed]);
  useEffect(
    () => saveLocks({ cats: lockedCats, specialSlots: lockedSpecialSlots, body: lockedBody }),
    [lockedCats, lockedSpecialSlots, lockedBody]
  );

  return useMemo(
    () => ({
      seed,
      setSeed,
      body,
      bodyMetrics,
      traits,
      skin,
      changeTrait,
      changeSpecial,
      changeBody,
      reroll,
      lockedCats,
      toggleCatLock,
      lockedSpecialSlots,
      toggleSpecialLock,
      lockedBody,
      toggleBodyLock,
    }),
    [
      seed, setSeed, body, bodyMetrics, traits, skin, changeTrait, changeSpecial, changeBody, reroll,
      lockedCats, toggleCatLock, lockedSpecialSlots, toggleSpecialLock, lockedBody, toggleBodyLock,
    ]
  );
}

export type CharacterSeed = ReturnType<typeof useCharacterSeed>;
