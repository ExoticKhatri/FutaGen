import { useEffect, useEffectEvent, type RefObject } from "react";

/** A scroll is over once the wheel has been still this long; until then it has had its one step. */
const QUIET_MS = 150;
/** Ignores the faint movement of fingers resting on a trackpad. */
const MIN_DELTA = 4;

/**
 * One scroll of the wheel or trackpad is one step up or down. Left to the browser, a single wheel notch is
 * too short to reach the next page and springs back. Sideways trackpad scrolling
 * and anything marked `data-own-scroll` stay native.
 */
export function useWheelSwipe(ref: RefObject<HTMLElement | null>, onStep: (by: 1 | -1) => void): void {
  const step = useEffectEvent(onStep);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let lastAt = -Infinity;
    let stepped = false;
    const onWheel = (e: WheelEvent) => {
      // Ctrl and the wheel is the browser's zoom, Shift scrolls sideways.
      if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (e.target instanceof Element && e.target.closest("[data-own-scroll]")) return;
      e.preventDefault();
      if (e.timeStamp - lastAt > QUIET_MS) stepped = false;
      lastAt = e.timeStamp;
      const isFaint = e.deltaMode === WheelEvent.DOM_DELTA_PIXEL && Math.abs(e.deltaY) < MIN_DELTA;
      if (stepped || isFaint) return;
      stepped = true;
      step(e.deltaY > 0 ? 1 : -1);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [ref]);
}
