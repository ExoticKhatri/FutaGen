export interface Sized {
  width: number;
  height: number;
}

/** Height per unit of width for images whose size is unknown. */
const FALLBACK_RATIO = 1.5;

export const ratioOf = ({ width, height }: Sized): number => (width > 0 && height > 0 ? height / width : FALLBACK_RATIO);

/**
 * Deals items, in order, into the currently shortest column — so the first row fills left to right and each
 * column then grows evenly, instead of filling one column top to bottom before the next starts. Ties go to
 * the leftmost column. The result for an item never depends on later items, so loading another page leaves
 * everything already placed where it was.
 */
export function distribute<T extends Sized>(items: readonly T[], columns: number): T[][] {
  const count = Math.max(1, Math.floor(columns));
  const result: T[][] = Array.from({ length: count }, () => []);
  const heights: number[] = new Array<number>(count).fill(0);

  for (const item of items) {
    let shortest = 0;
    for (let c = 1; c < count; c++) {
      if (heights[c] < heights[shortest]) shortest = c;
    }
    result[shortest].push(item);
    heights[shortest] += ratioOf(item);
  }
  return result;
}

/** Panel width from which three columns still leave readable tiles. */
const THREE_COLUMN_WIDTH_PX = 420;

export const columnsFor = (panelWidth: number): number => (panelWidth >= THREE_COLUMN_WIDTH_PX ? 3 : 2);
