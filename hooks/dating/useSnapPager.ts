import { useCallback, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { currentPage, scrollToPage, type SwipeAxis } from "@/lib/dating/swipe";

/**
 * Follows which page of a snapping scroller is showing. The browser does the swiping itself, so it stays
 * smooth on phones; this only re-renders when the page changes.
 */
export function useSnapPager(axis: SwipeAxis) {
  const ref = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);

  const onScroll = useCallback(() => {
    const showing = ref.current && currentPage(ref.current, axis);
    if (showing !== null) setPage(showing);
  }, [axis]);

  /** Scrolling past either end does nothing. */
  const step = useCallback(
    (by: 1 | -1) => {
      const el = ref.current;
      const showing = el && currentPage(el, axis);
      if (el && showing !== null) scrollToPage(el, axis, showing + by);
    },
    [axis]
  );

  // Next keeps a page that was left, but hidden elements lose their scroll position.
  const restore = useEffectEvent(() => {
    if (ref.current && page > 0) scrollToPage(ref.current, axis, page, false);
  });
  useLayoutEffect(() => restore(), []);

  return { ref, page, onScroll, step };
}
