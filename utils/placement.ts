/** Where a menu goes next to its field, in viewport pixels. Pure, so it can be tested without a browser. */

export interface Edges {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface MenuPlacement {
  /** Opens above the field instead of below it. */
  up: boolean;
  /** The height to cap the menu at, or null when it fits as it is. */
  maxHeight: number | null;
  /** How far to move the menu sideways to keep it in view; negative is to the left. */
  shift: number;
}

/**
 * Goes below the field unless it does not fit there and there is more room above. A menu that sticks out on
 * the right moves left, but never past the left edge. `menu` is measured where it lands without any help.
 */
export function placeMenu(field: Edges, menu: Edges, band: Edges, gap: number): MenuPlacement {
  const below = band.bottom - field.bottom - gap;
  const above = field.top - band.top - gap;
  const height = menu.bottom - menu.top;
  const up = height > below && above > below;
  const room = Math.max(up ? above : below, 0);
  const over = Math.max(menu.right - band.right, 0);
  const spare = Math.max(menu.left - band.left, 0);
  return { up, maxHeight: height > room ? room : null, shift: over > 0 ? -Math.min(over, spare) : 0 };
}
