import { useLayoutEffect, useState, type RefObject } from "react";
import { columnsFor } from "@/lib/library/masonry";

/**
 * How many columns the masonry has room for in the element, kept up to date; 0 until it has been measured.
 * Holds the count and not the width, so resizing redraws the grid only when a column comes or goes.
 */
export function useColumnCount(ref: RefObject<HTMLElement | null>): number {
  const [columns, setColumns] = useState(0);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => {
      if (element.clientWidth > 0) setColumns(columnsFor(element.clientWidth));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return columns;
}
