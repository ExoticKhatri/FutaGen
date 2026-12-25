import { useCallback, useState } from "react";

/** A set of values with an immutable toggle — used for every "locked" collection on the page. */
export function useToggleSet<T>(): readonly [ReadonlySet<T>, (value: T) => void] {
  const [set, setSet] = useState<ReadonlySet<T>>(new Set());

  const toggle = useCallback((value: T) => {
    setSet((prev) => {
      const next = new Set(prev);
      if (next.has(value)) {
        next.delete(value);
      } else {
        next.add(value);
      }
      return next;
    });
  }, []);

  return [set, toggle] as const;
}
