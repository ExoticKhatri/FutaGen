import { useLayoutEffect, type RefObject } from "react";
import { placeMenu, type Edges } from "@/utils/placement";

/** Matches the menu's `mt-2`; also kept free at the sides of the screen. */
const GAP_PX = 8;

/** What a placement sets, cleared before measuring again. */
const PLACED = ["top", "bottom", "margin-top", "margin-bottom", "margin-left", "max-height"] as const;

/** The area the menu can be seen in: the window, narrowed by scrolling parents and any bar floating over it. */
function visibleBand(element: HTMLElement): Edges {
  // Not innerWidth: on a phone that grows with whatever sticks out, which is what this has to prevent.
  let band: Edges = { top: 0, bottom: window.innerHeight, left: GAP_PX, right: document.documentElement.clientWidth - GAP_PX };
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    if (getComputedStyle(parent).overflowY === "visible" || parent === document.documentElement) continue;
    const rect = parent.getBoundingClientRect();
    band = {
      top: Math.max(band.top, rect.top),
      bottom: Math.min(band.bottom, rect.bottom),
      left: Math.max(band.left, rect.left),
      right: Math.min(band.right, rect.right),
    };
  }
  document.querySelectorAll<HTMLElement>("[data-bottom-overlay]").forEach((bar) => {
    if (getComputedStyle(bar).position !== "fixed") return;
    band = { ...band, bottom: Math.min(band.bottom, bar.getBoundingClientRect().top) };
  });
  return band;
}

function place(field: HTMLElement, panel: HTMLElement): void {
  PLACED.forEach((property) => panel.style.removeProperty(property));
  const { up, maxHeight, shift } = placeMenu(field.getBoundingClientRect(), panel.getBoundingClientRect(), visibleBand(field), GAP_PX);
  if (up) {
    panel.style.setProperty("top", "auto");
    panel.style.setProperty("bottom", "100%");
    panel.style.setProperty("margin-top", "0");
    panel.style.setProperty("margin-bottom", `${GAP_PX}px`);
  }
  if (shift !== 0) panel.style.setProperty("margin-left", `${shift}px`);
  if (maxHeight !== null) panel.style.setProperty("max-height", `${maxHeight}px`);
}

/**
 * Keeps an open menu in view: upward when it does not fit below its field, moved left when it would leave the
 * screen, and no taller than the side it lands on. Measured when it opens and when the window changes size.
 */
export function useMenuPlacement(open: boolean, anchor: RefObject<HTMLElement | null>, menu: RefObject<HTMLElement | null>): void {
  useLayoutEffect(() => {
    const field = anchor.current;
    const panel = menu.current;
    if (!open || !field || !panel) return;
    place(field, panel);

    let width = window.innerWidth;
    const onResize = () => {
      // On touch screens the address bar changes the height while scrolling; the menu must not jump for that.
      if (window.innerWidth === width && window.matchMedia("(pointer: coarse)").matches) return;
      width = window.innerWidth;
      place(field, panel);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open, anchor, menu]);
}
