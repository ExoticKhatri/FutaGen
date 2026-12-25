import { useSyncExternalStore } from "react";

/** True while the viewport is at least `px` wide. False on the server, so the first render matches it. */
export function useMinWidth(px: number): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(`(min-width: ${px}px)`);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(`(min-width: ${px}px)`).matches,
    () => false
  );
}
