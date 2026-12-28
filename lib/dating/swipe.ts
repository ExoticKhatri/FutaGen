import { clamp } from "@/utils/math";

/** "x" goes through one demon's pictures, "y" through the demons. */
export type SwipeAxis = "x" | "y";

/** Dragging past this share of the page turns it. */
const TURN_SHARE = 0.15;
/** A quick flick turns the page however short it is, from this speed (px per ms) and length (px). */
const FLICK_SPEED = 0.4;
const FLICK_MIN_PX = 20;

const pageSize = (el: HTMLElement, axis: SwipeAxis): number => (axis === "x" ? el.clientWidth : el.clientHeight);

/** The page a scroller is showing, or null while it is hidden and has no size. */
export function currentPage(el: HTMLElement, axis: SwipeAxis): number | null {
  const size = pageSize(el, axis);
  return size > 0 ? Math.round((axis === "x" ? el.scrollLeft : el.scrollTop) / size) : null;
}

export function scrollToPage(el: HTMLElement, axis: SwipeAxis, page: number, smooth = true): void {
  const animate = smooth && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollTo({ [axis === "x" ? "left" : "top"]: page * pageSize(el, axis), behavior: animate ? "smooth" : "instant" });
}

/** The page to land on after dragging `moved` px (positive is forward) from page `from`. */
export function pageAfterDrag(el: HTMLElement, axis: SwipeAxis, from: number, moved: number, ms: number): number {
  const size = pageSize(el, axis);
  const distance = Math.abs(moved);
  const flicked = distance >= FLICK_MIN_PX && distance / Math.max(ms, 1) >= FLICK_SPEED;
  const turned = distance > size * TURN_SHARE || flicked;
  const length = axis === "x" ? el.scrollWidth : el.scrollHeight;
  const last = Math.max(0, Math.round(length / Math.max(size, 1)) - 1);
  return clamp(from + (turned ? Math.sign(moved) : 0), 0, last);
}
