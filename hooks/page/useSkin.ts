import { useCallback, useEffect, useMemo, useRef } from "react";
import { loadSavedSeed } from "@/lib/seed/savedSeed";
import { useStableCallback } from "@/hooks/shared/useStableCallback";
import { useToggleSet } from "@/hooks/shared/useToggleSet";
import { skinBlock, writeSkin } from "@/lib/skin/character";
import { raiseTo, resolveSkin, scoreNeeded, type SkinValues } from "@/lib/skin/model";
import { rollSkin, type SkinControl } from "@/lib/skin/roll";
import { loadSkinLocks, saveSkinLocks } from "@/lib/skin/savedLocks";
import { decodeSkin } from "@/lib/skin/seed";

type UpdateSeed = (change: (seed: string) => string) => void;

/** The skin part of the character: read from the seed, written back to it, with its own locks. */
export function useSkin(seed: string, updateSeed: UpdateSeed) {
  // Worked out from the block alone, so a change elsewhere in the seed leaves the skin controls still.
  const block = skinBlock(seed);
  const values = useMemo(() => decodeSkin(block), [block]);
  const skin = useMemo(() => resolveSkin(values), [values]);
  const [locked, toggleLock, lockAll] = useToggleSet<SkinControl>();

  /** Changes something by hand; the score follows when the pick needs a higher one. */
  const change = useCallback(
    (patch: Partial<SkinValues>) =>
      updateSeed((prev) => writeSkin(prev, raiseTo({ ...decodeSkin(skinBlock(prev)), ...patch }, scoreNeeded(patch)))),
    [updateSeed]
  );

  /** Gives a freshly rolled seed its skin: a new one that keeps whatever is locked now. */
  const rollInto = useStableCallback((nextSeed: string) => writeSkin(nextSeed, rollSkin(values, locked)));

  // Locks belong to the saved character; without one, old locks are dropped. The ref makes StrictMode's repeat a no-op.
  const restored = useRef(false);
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    if (loadSavedSeed()) lockAll(loadSkinLocks());
  }, [lockAll]);

  // After the effect above, which has to read what is stored before this replaces it.
  useEffect(() => saveSkinLocks(locked), [locked]);

  return useMemo(
    () => ({ values, skin, locked, toggleLock, change, rollInto }),
    [values, skin, locked, toggleLock, change, rollInto]
  );
}

export type SkinEditor = ReturnType<typeof useSkin>;
