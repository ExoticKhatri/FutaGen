import { useEffect, type RefObject } from "react";
import { currentPage, pageAfterDrag, scrollToPage, type SwipeAxis } from "@/lib/dating/swipe";

/** Movement before a press counts as a swipe, and which way it goes is settled. */
const START_PX = 6;
/** Snapping is switched back on after this long where the browser doesn't report the end of a scroll. */
const SETTLE_MS = 700;

interface Drag {
  pointerId: number;
  startX: number;
  startY: number;
  startedAt: number;
  target: EventTarget | null;
  /** Set once the direction is known. */
  scroller?: { el: HTMLElement; axis: SwipeAxis; from: number; origin: number };
}

/** Turns snapping back on once the scroller has come to rest. */
function restoreSnapWhenSettled(el: HTMLElement): () => void {
  const finish = () => {
    clearTimeout(timer);
    el.removeEventListener("scrollend", finish);
    el.style.scrollSnapType = "";
  };
  const timer = setTimeout(finish, SETTLE_MS);
  el.addEventListener("scrollend", finish);
  return finish;
}

/**
 * Lets a mouse swipe like a finger: up and down moves `feedRef`, sideways moves the `[data-photo-strip]`
 * under the pointer. Touch is left to the browser, which scrolls natively.
 */
export function useMouseSwipe(feedRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const feed = feedRef.current;
    if (!feed) return;
    let drag: Drag | null = null;
    let settle: (() => void) | null = null;

    const begin = (current: Drag, dx: number, dy: number) => {
      const axis: SwipeAxis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      const el = axis === "y" ? feed : current.target instanceof Element ? current.target.closest<HTMLElement>("[data-photo-strip]") : null;
      if (!el) return;
      settle?.();
      el.style.scrollSnapType = "none";
      feed.setPointerCapture(current.pointerId);
      current.scroller = { el, axis, from: currentPage(el, axis) ?? 0, origin: axis === "x" ? el.scrollLeft : el.scrollTop };
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      if (e.target instanceof Element && e.target.closest("button, a, [data-own-scroll]")) return;
      drag = { pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, startedAt: e.timeStamp, target: e.target };
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.pointerId) return;
      const dx = drag.startX - e.clientX;
      const dy = drag.startY - e.clientY;
      if (!drag.scroller && Math.hypot(dx, dy) >= START_PX) begin(drag, dx, dy);
      if (!drag.scroller) return;
      const { el, axis, origin } = drag.scroller;
      if (axis === "x") el.scrollLeft = origin + dx;
      else el.scrollTop = origin + dy;
    };
    const onEnd = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.pointerId) return;
      const { scroller, startX, startY, startedAt } = drag;
      drag = null;
      if (!scroller) return;
      const { el, axis, from } = scroller;
      const moved = e.type === "pointercancel" ? 0 : axis === "x" ? startX - e.clientX : startY - e.clientY;
      settle = restoreSnapWhenSettled(el);
      scrollToPage(el, axis, pageAfterDrag(el, axis, from, moved, e.timeStamp - startedAt));
    };

    feed.addEventListener("pointerdown", onDown);
    feed.addEventListener("pointermove", onMove);
    feed.addEventListener("pointerup", onEnd);
    feed.addEventListener("pointercancel", onEnd);
    return () => {
      settle?.();
      if (drag?.scroller) drag.scroller.el.style.scrollSnapType = "";
      feed.removeEventListener("pointerdown", onDown);
      feed.removeEventListener("pointermove", onMove);
      feed.removeEventListener("pointerup", onEnd);
      feed.removeEventListener("pointercancel", onEnd);
    };
  }, [feedRef]);
}
