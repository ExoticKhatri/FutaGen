"use client";

import { ChevronDown, Lock, LockOpen } from "lucide-react";

export interface DropdownOption {
  value: string;
  label: string;
}

interface TraitDropdownProps {
  /** Omit to render the dropdown with no caption — e.g. when a section heading above it already says what it is */
  label?: string;
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  /** Use accent colour scheme (for special traits / art style) */
  accent?: boolean;
  /** When true, renders the row as locked — reroll should skip this trait */
  locked?: boolean;
  /** Supplying this renders the lock segment; omit to hide it entirely (e.g. art style) */
  onToggleLock?: () => void;
  /** Disables the lock button without hiding it (e.g. an empty special slot) */
  lockDisabled?: boolean;
}

export default function TraitDropdown({
  label,
  value,
  options,
  onChange,
  disabled = false,
  accent = false,
  locked = false,
  onToggleLock,
  lockDisabled = false,
}: TraitDropdownProps) {
  const showLock = typeof onToggleLock === "function";

  const rowBorder = locked
    ? "border-accent/30 bg-accent/5"
    : accent
      ? "border-accent/10 bg-surface-raised hover:border-accent/25"
      : "border-border bg-surface-raised hover:border-foreground/20";

  // The selected value itself stays near-white for readability — accent is
  // reserved for the label/chevron/border so it still reads as "special".
  const textColour = locked ? "text-accent/90" : "text-foreground/90";
  const labelColour = locked ? "text-accent/70" : accent ? "text-accent/60" : "text-muted";
  const chevronColour = locked ? "text-accent/50" : accent ? "text-accent/30" : "text-muted";

  return (
    <div className="space-y-1.5">
      {label && (
        <label className={`block px-1 text-[9px] font-bold uppercase tracking-[0.2em] ${labelColour}`}>
          {label}
        </label>
      )}

      <div className={`flex items-stretch overflow-hidden rounded-xl border transition-colors ${rowBorder}`}>
        <div className="relative min-w-0 flex-1">
          <select
            disabled={disabled}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={`w-full cursor-pointer appearance-none truncate bg-transparent py-2.5 pl-3 pr-8 text-[11px] font-mono outline-none transition-opacity disabled:cursor-not-allowed disabled:opacity-40 ${textColour}`}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-surface-raised text-foreground">
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown
            size={12}
            className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 ${chevronColour}`}
          />
        </div>

        {showLock && (
          <button
            type="button"
            onClick={onToggleLock}
            disabled={disabled || lockDisabled}
            title={lockDisabled ? "Nothing to lock" : locked ? "Unlock trait" : "Lock trait — skip it on reroll"}
            className={`flex w-9 shrink-0 items-center justify-center border-l transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${
              locked
                ? "border-accent/20 bg-accent/10 text-accent"
                : "border-border text-muted hover:bg-accent/5 hover:text-accent"
            }`}
          >
            {locked ? <Lock size={12} /> : <LockOpen size={12} />}
          </button>
        )}
      </div>
    </div>
  );
}
