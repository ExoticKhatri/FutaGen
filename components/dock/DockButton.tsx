import type { ReactNode } from "react";
import { PRIMARY_BUTTON } from "@/utils/buttons";

// The size comes from --dock-button, set once by the dock, so buttons and the tab highlight always agree.
const BASE =
  "relative flex h-(--dock-button) shrink-0 items-center justify-center rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/40 disabled:cursor-not-allowed";

const VARIANTS = {
  /** A round icon button; hover turns it accent. */
  icon: "w-(--dock-button) text-muted enabled:hover:bg-accent/5 enabled:hover:text-accent disabled:opacity-40",
  /** The open tab: the sliding highlight behind it is its background. */
  current: "w-(--dock-button) text-accent disabled:opacity-40",
  /** The main action, a labelled pill (icon only on phones). */
  primary: `${PRIMARY_BUTTON} min-w-(--dock-button) gap-1.5 px-2.5 sm:px-3`,
} as const;

interface DockButtonProps {
  /** Name for screen readers. */
  label: string;
  /** Tooltip; defaults to the label. */
  title?: string;
  variant?: keyof typeof VARIANTS;
  onClick: () => void;
  disabled?: boolean;
  pressed?: boolean;
  shortcuts?: string;
  className?: string;
  children: ReactNode;
}

export default function DockButton({
  label,
  title = label,
  variant = "icon",
  onClick,
  disabled,
  pressed,
  shortcuts,
  className = "",
  children,
}: DockButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={label}
      aria-pressed={pressed}
      aria-keyshortcuts={shortcuts}
      className={`${BASE} ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </button>
  );
}
