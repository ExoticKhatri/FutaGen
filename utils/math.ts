export const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));

export const clamp01 = (v: number): number => clamp(v, 0, 1);

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/**
 * The cell of a rows × cols grid that a position falls in. Positions run 0..steps on both axes
 * (x to the right, y upward); every cell spans an equal share of its axis, and row 0 is the top.
 */
export function gridCellAt(rows: number, cols: number, x: number, y: number, steps: number): { row: number; col: number } {
  return {
    col: Math.min(cols - 1, Math.floor((x / steps) * cols)),
    row: Math.min(rows - 1, Math.floor((1 - y / steps) * rows)),
  };
}
