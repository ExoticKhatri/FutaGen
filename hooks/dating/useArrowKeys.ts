import { useEffect, useEffectEvent } from "react";
import type { SwipeAxis } from "@/lib/dating/swipe";

const KEYS: Record<SwipeAxis, Record<string, 1 | -1>> = {
  x: { ArrowLeft: -1, ArrowRight: 1 },
  y: { ArrowUp: -1, ArrowDown: 1 },
};

/** Arrow keys along one axis step a pager, from anywhere on the page. */
export function useArrowKeys(axis: SwipeAxis, onStep: (by: 1 | -1) => void, enabled = true): void {
  const step = useEffectEvent(onStep);

  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const by = KEYS[axis][e.key];
      if (!by || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      // Also when held down, or the browser would scroll by itself.
      e.preventDefault();
      if (!e.repeat) step(by);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [axis, enabled]);
}
