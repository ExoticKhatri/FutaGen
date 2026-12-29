import { useRef, type PointerEvent } from "react";

/** Letting go this far down closes the sheet; a quick flick does so from FLICK_PX. */
const CLOSE_PX = 110;
const FLICK_PX = 24;
/** px per ms. */
const FLICK_SPEED = 0.5;

const sheetOf = (e: PointerEvent) => e.currentTarget.closest<HTMLElement>("dialog");

/**
 * Pulls a bottom sheet (a dialog) down with a finger or the mouse, closing it when it is let go far enough. Spread the
 * result on its handle. It writes straight to the element's style, so nothing re-renders while dragging.
 */
export function useSheetDrag(onClose: () => void) {
  const start = useRef<{ y: number; at: number } | null>(null);

  const end = (e: PointerEvent, cancelled: boolean) => {
    const from = start.current;
    const el = sheetOf(e);
    start.current = null;
    if (!from || !el) return;
    // Without the inline values the stylesheet's transition takes over, back up or on down.
    el.style.transition = "";
    el.style.translate = "";
    const moved = e.clientY - from.y;
    const flicked = moved > FLICK_PX && moved / Math.max(e.timeStamp - from.at, 1) > FLICK_SPEED;
    if (!cancelled && (moved > CLOSE_PX || flicked)) onClose();
  };

  return {
    onPointerDown: (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as Element).closest("button")) return;
      // Beside the picture it is a panel, not a sheet.
      const el = sheetOf(e);
      if (!el || getComputedStyle(el).bottom !== "0px") return;
      start.current = { y: e.clientY, at: e.timeStamp };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: PointerEvent) => {
      const el = sheetOf(e);
      if (!start.current || !el) return;
      el.style.transition = "none";
      el.style.translate = `0 ${Math.max(0, e.clientY - start.current.y)}px`;
    },
    onPointerUp: (e: PointerEvent) => end(e, false),
    onPointerCancel: (e: PointerEvent) => end(e, true),
  };
}
