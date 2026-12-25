import { useCallback, useMemo, useState } from "react";
import { deriveMetrics, type BodyControl, type BodyValues } from "@/lib/body/model";
import { CHARACTER_INDEX } from "@/lib/seed/active";
import { buildRerollSeed } from "@/lib/seed/reroll";
import { readBody, writeBody } from "@/lib/seed/seedEngine";
import type { StandardTraitCategory } from "@/types/traits";
import { useToggleSet } from "./useToggleSet";

/**
 * The character: its seed, the body decoded from that seed, and the locks that
 * reroll respects. The body is never stored separately — the seed is the single source of truth.
 */
export type CharacterSeed = ReturnType<typeof useCharacterSeed>;

export function useCharacterSeed() {
  const [seed, setSeed] = useState("");
  const [lockedCats, toggleCatLock] = useToggleSet<StandardTraitCategory>();
  const [lockedSpecialSlots, toggleSpecialLock] = useToggleSet<number>();
  const [lockedBody, toggleBodyLock] = useToggleSet<BodyControl>();

  const body = useMemo(() => readBody(seed, CHARACTER_INDEX), [seed]);
  const bodyMetrics = useMemo(() => deriveMetrics(body), [body]);

  const changeBody = useCallback(
    (patch: Partial<BodyValues>) => setSeed(writeBody(seed, CHARACTER_INDEX, { ...body, ...patch })),
    [seed, body]
  );

  const rerollSeed = useCallback(
    () => buildRerollSeed(seed, { cats: lockedCats, specialSlots: lockedSpecialSlots, body: lockedBody }),
    [seed, lockedCats, lockedSpecialSlots, lockedBody]
  );

  return {
    seed,
    setSeed,
    body,
    bodyMetrics,
    changeBody,
    rerollSeed,
    lockedCats,
    toggleCatLock,
    lockedSpecialSlots,
    toggleSpecialLock,
    lockedBody,
    toggleBodyLock,
  };
}
