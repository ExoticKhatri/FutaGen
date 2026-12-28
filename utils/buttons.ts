// Tailwind finds classes by reading this file, so every class name is written out in full.
// `not-disabled:` and not `enabled:`, because some of these buttons are links.

/** Shape shared by every small square icon button: size, radius, border, transitions, disabled look. */
export const ICON_BUTTON_SHAPE =
  "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border outline-hidden transition-colors focus-visible:border-accent disabled:cursor-not-allowed disabled:opacity-30";

/** A resting icon button; hover turns it accent. */
export const ICON_BUTTON = `${ICON_BUTTON_SHAPE} border-border text-muted not-disabled:hover:border-accent/30 not-disabled:hover:bg-accent/5 not-disabled:hover:text-accent`;

/** Invisible ~36px hit area for touch screens, for a button that is already positioned (relative or absolute). */
export const TOUCH_AREA = "pointer-coarse:after:absolute pointer-coarse:after:-inset-2 pointer-coarse:after:content-['']";

/** The same for a button that keeps its small look in the normal flow. Add to any icon button. */
export const TOUCH_TARGET = `relative ${TOUCH_AREA}`;

/** Tooltip for a lock toggle, so every lock in the app says the same thing. */
export const lockTitle = (locked: boolean): string =>
  locked ? "Unlock — reroll may change this" : "Lock — reroll keeps this";

/** The main action of a surface: an accent pill. Add size and padding where used. */
export const PRIMARY_BUTTON =
  "rounded-full border border-accent/30 bg-accent/5 text-[10px] font-bold uppercase tracking-[0.2em] text-accent outline-none transition-colors enabled:hover:bg-accent enabled:hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-accent/40 disabled:cursor-not-allowed disabled:opacity-60";

const TEXT_BUTTON_SHAPE =
  "flex items-center justify-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] transition-colors disabled:cursor-not-allowed";

/** The text-button counterpart of ICON_BUTTON, for actions that need a word. */
export const TEXT_BUTTON = `${TEXT_BUTTON_SHAPE} border-border text-muted not-disabled:hover:border-accent/30 not-disabled:hover:bg-accent/5 not-disabled:hover:text-accent disabled:opacity-40`;

/** A text button for something that can't be undone. */
export const DANGER_TEXT_BUTTON = `${TEXT_BUTTON_SHAPE} border-danger/30 text-danger/90 not-disabled:hover:bg-danger not-disabled:hover:text-white disabled:opacity-50`;
