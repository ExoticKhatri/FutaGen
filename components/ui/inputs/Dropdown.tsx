"use client";

import { memo, useCallback, useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Lock, LockOpen } from "lucide-react";
import { lockTitle } from "@/utils/buttons";
import { useDismiss } from "@/hooks/shared/useDismiss";
import { useMenuPlacement } from "@/hooks/shared/useMenuPlacement";
import { CAPS_LABEL } from "@/utils/labels";
import DropdownMenu from "./DropdownMenu";

export interface DropdownOption<T extends string = string> {
  value: T;
  label: string;
  /** A one-line description. Shown under the name when the dropdown has `showHints`. */
  hint?: string;
}

interface DropdownProps<T extends string> {
  /** Caption above the field. Omit when a section title above already names it; then pass `ariaLabel`. */
  label?: string;
  ariaLabel?: string;
  value: string;
  options: readonly DropdownOption<T>[];
  onChange: (value: T) => void;
  disabled?: boolean;
  /** Accent tint, for special traits. */
  accent?: boolean;
  /** Describe every option: the hint sits in the field and under each name, and the menu is as wide as the panel. */
  showHints?: boolean;
  /** Supplying this adds a lock segment (reroll skips locked traits). */
  onToggleLock?: () => void;
  locked?: boolean;
  /** Disables the lock without hiding it (e.g. an empty special slot). */
  lockDisabled?: boolean;
}

/**
 * The one dropdown. It opens a menu over the page; with `showHints` each option is described (art style),
 * with `onToggleLock` the field has a lock (traits). Opens with a click or ArrowDown/ArrowUp; arrows, Home,
 * End and typing move; Enter picks; Escape or an outside press closes.
 */
function Dropdown<T extends string>({
  label,
  ariaLabel,
  value,
  options,
  onChange,
  disabled = false,
  accent = false,
  showHints = false,
  onToggleLock,
  locked = false,
  lockDisabled = false,
}: DropdownProps<T>) {
  const [open, setOpen] = useState(false);
  // The menu closes when the field is disabled (e.g. while generating) and must not come back by itself afterwards.
  if (disabled && open) setOpen(false);
  const isOpen = open && !disabled;
  const close = useCallback(() => setOpen(false), []);
  const trigger = useRef<HTMLButtonElement>(null);
  const root = useDismiss(isOpen, close, trigger);
  const menu = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const current = options.find((o) => o.value === value);
  const name = label ?? ariaLabel ?? "Options";
  const hasLock = typeof onToggleLock === "function";
  // Must run before the effect below, so the menu is in its final place when it is scrolled into view.
  useMenuPlacement(isOpen, root, menu);

  // On open: bring the menu into view (phones), then focus the chosen option.
  useEffect(() => {
    if (!isOpen) return;
    menu.current?.scrollIntoView({ block: "nearest" });
    const chosen = menu.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    (chosen ?? menu.current?.querySelector<HTMLElement>('[role="option"]'))?.focus();
  }, [isOpen]);

  const pick = (next: T) => {
    onChange(next);
    close();
    trigger.current?.focus();
  };

  const tint = locked
    ? "border-accent/30 bg-accent/5"
    : accent
      ? "border-accent/15 bg-surface-raised/60 hover:border-accent/30 hover:bg-accent/5"
      : "border-border bg-surface-raised/60 hover:border-accent/30 hover:bg-accent/5";

  return (
    <div ref={root} className={`relative ${label ? "flex flex-col gap-1.5" : ""}`}>
      {label && (
        <span className={`block px-1 ${CAPS_LABEL} ${locked ? "text-accent/70" : accent ? "text-accent/60" : "text-muted"}`}>
          {label}
        </span>
      )}

      <div className={`flex items-stretch overflow-hidden rounded-xl border transition-colors ${isOpen ? "border-accent/30 bg-accent/5" : tint}`}>
        <button
          ref={trigger}
          type="button"
          disabled={disabled || options.length === 0}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={isOpen ? menuId : undefined}
          aria-label={`${name}: ${current?.label ?? "none"}`}
          onClick={() => setOpen((o) => !o)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              setOpen(true);
            }
          }}
          className="flex min-w-0 flex-1 items-center gap-3 py-2.5 pl-3 pr-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/40 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span className={`truncate font-mono text-[11px] ${showHints ? "shrink-0 font-bold tracking-wide" : ""} ${locked ? "text-accent/90" : "text-foreground/90"}`}>
            {current?.label ?? "—"}
          </span>
          {showHints && current?.hint && <span className="hidden min-w-0 flex-1 truncate text-[10px] text-muted md:block">{current.hint}</span>}
          <ChevronDown size={12} className={`ml-auto shrink-0 transition-transform ${isOpen ? "rotate-180" : ""} ${locked ? "text-accent/50" : "text-muted"}`} />
        </button>

        {hasLock && (
          <button
            type="button"
            onClick={onToggleLock}
            disabled={disabled || lockDisabled}
            aria-pressed={locked}
            aria-label={`${locked ? "Unlock" : "Lock"} ${name}`}
            title={lockDisabled ? "Nothing to lock" : lockTitle(locked)}
            className={`flex w-9 shrink-0 items-center justify-center border-l outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/40 disabled:cursor-not-allowed disabled:opacity-30 ${
              locked ? "border-accent/20 bg-accent/10 text-accent" : "border-border text-muted hover:bg-accent/5 hover:text-accent"
            }`}
          >
            {locked ? <Lock size={12} /> : <LockOpen size={12} />}
          </button>
        )}
      </div>

      {isOpen && (
        <DropdownMenu
          ref={menu}
          id={menuId}
          name={name}
          value={value}
          options={options}
          showHints={showHints}
          onPick={pick}
          onTabAway={close}
        />
      )}
    </div>
  );
}

// memo() loses the type parameter; the cast gives it back.
export default memo(Dropdown) as typeof Dropdown;
