import { useCallback, useState } from "react";

type ToggleSet<T> = readonly [set: ReadonlySet<T>, toggle: (value: T) => void, addAll: (values: readonly T[]) => void];

/** A set of values with immutable updates — used for locked controls and open cards. */
export function useToggleSet<T>(initial: () => Iterable<T> = () => []): ToggleSet<T> {
  const [set, setSet] = useState<ReadonlySet<T>>(() => new Set(initial()));

  const toggle = useCallback((value: T) => {
    setSet((prev) => {
      const next = new Set(prev);
      if (!next.delete(value)) next.add(value);
      return next;
    });
  }, []);

  const addAll = useCallback((values: readonly T[]) => {
    setSet((prev) => (values.every((v) => prev.has(v)) ? prev : new Set([...prev, ...values])));
  }, []);

  return [set, toggle, addAll];
}
