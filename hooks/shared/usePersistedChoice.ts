import { useCallback, useState } from "react";
import { readStored, writeStored } from "@/lib/storage/safeStorage";
import { useAfterMount } from "./useAfterMount";

/**
 * A choice from a fixed set that is remembered in localStorage. The first render uses `fallback`, the
 * stored value is applied right after mount, and only a value that passes `isValid` is ever used — a
 * stale or edited entry just falls back.
 */
export function usePersistedChoice<T extends string>(
  storageKey: string,
  fallback: T,
  isValid: (value: string) => value is T
): readonly [value: T, choose: (next: T) => void] {
  const [value, setValue] = useState<T>(fallback);

  useAfterMount(() => {
    const stored = readStored(storageKey);
    if (stored !== null && isValid(stored)) setValue(stored);
  });

  const choose = useCallback(
    (next: T) => {
      setValue(next);
      writeStored(storageKey, next);
    },
    [storageKey]
  );

  return [value, choose];
}
