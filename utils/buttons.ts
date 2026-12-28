// Full class names (not built from parts) so Tailwind can see them.

/** Shape shared by every small square icon button: size, radius, border, transitions, disabled look. */
export const ICON_BUTTON_SHAPE =
  "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border outline-hidden transition-colors focus-visible:border-accent disabled:cursor-not-allowed disabled:opacity-30";

/** A resting icon button; hover turns it accent. */
export const ICON_BUTTON = `${ICON_BUTTON_SHAPE} border-border text-muted hover:border-accent/30 hover:bg-accent/5 hover:text-accent`;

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

/** The text-button counterpart of ICON_BUTTON, for actions that need a word. */
export const TEXT_BUTTON =
  "flex items-center justify-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-muted transition-colors hover:border-accent/30 hover:bg-accent/5 hover:text-accent disabled:cursor-not-allowed disabled:opacity-40";

export const DANGER_TEXT_BUTTON =
  "flex items-center justify-center gap-1.5 rounded-md border border-danger/30 px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-danger/90 transition-colors hover:bg-danger hover:text-white disabled:cursor-not-allowed disabled:opacity-50";
