"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { DYED_COLORS, NATURAL_COLORS, type ColorKey, type HairColor } from "./color";
import { CONTROL_MIN_LENGTH, type HairControl, type HairValues, type ResolvedHair } from "./model";
import { LENGTHS } from "./shape";

/** What every layer of the panel receives. */
export interface LayerProps {
  hair: HairValues;
  resolved: ResolvedHair;
  onChange: (patch: Partial<HairValues>) => void;
  lock: (control: HairControl) => { locked: boolean; onToggleLock: () => void };
}

// ── Layer heading ─────────────────────────────────────────────────────────
interface LayerSectionProps {
  icon: LucideIcon;
  title: string;
  note: string;
  children: ReactNode;
}

export function LayerSection({ icon: Icon, title, note, children }: LayerSectionProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-baseline gap-2 border-b border-border/60 px-1 pb-2">
        <Icon size={12} className="translate-y-0.5 text-accent" />
        <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/90">{title}</h3>
        <span className="truncate text-[10px] text-muted">{note}</span>
      </div>
      {children}
    </div>
  );
}

// ── Length gate note ──────────────────────────────────────────────────────
export function GateNote({ control }: { control: HairControl }) {
  return (
    <p className="px-1 text-[10px] leading-snug text-muted">
      Needs {LENGTHS[CONTROL_MIN_LENGTH[control]].label.toLowerCase()} length or longer · value kept, not drawn
    </p>
  );
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="px-1 text-[10px] leading-snug text-muted">{children}</p>;
}

// ── Chips ─────────────────────────────────────────────────────────────────
export interface Chip<K extends string> {
  key: K;
  label: string;
  icon?: LucideIcon;
  /** Small second line, e.g. the length an option needs. */
  note?: string;
  disabled?: boolean;
}

interface ChipGridProps<K extends string> {
  chips: readonly Chip<K>[];
  isActive: (key: K) => boolean;
  onPick: (key: K) => void;
  ariaLabel: string;
  /** Grid column classes. */
  className: string;
  disabled?: boolean;
}

export function ChipGrid<K extends string>({ chips, isActive, onPick, ariaLabel, className, disabled = false }: ChipGridProps<K>) {
  return (
    <div role="group" aria-label={ariaLabel} className={`grid gap-1.5 px-1 ${className}`}>
      {chips.map((chip) => {
        const active = isActive(chip.key);
        const Icon = chip.icon;
        return (
          <button
            key={chip.key}
            type="button"
            aria-pressed={active}
            disabled={disabled || chip.disabled}
            onClick={() => onPick(chip.key)}
            className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg border px-1.5 py-2 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:cursor-not-allowed disabled:opacity-35 ${
              active
                ? "border-accent/50 bg-accent/10 text-accent shadow-[0_0_12px_var(--accent-glow)]"
                : "border-border bg-background/40 text-foreground/75 enabled:hover:border-accent/30 enabled:hover:text-accent"
            }`}
          >
            {Icon && <Icon size={13} aria-hidden />}
            <span className="w-full truncate text-[10px] font-semibold leading-none">{chip.label}</span>
            {chip.note && <span className="w-full truncate text-[8px] leading-none text-muted">{chip.note}</span>}
          </button>
        );
      })}
    </div>
  );
}

// ── Color swatches ────────────────────────────────────────────────────────
interface SwatchRowProps {
  title: string;
  colors: readonly HairColor[];
  value: ColorKey;
  onPick: (key: ColorKey) => void;
  disabled: boolean;
}

function SwatchRow({ title, colors, value, onPick, disabled }: SwatchRowProps) {
  return (
    <div className="space-y-1.5">
      <span className="text-[8px] uppercase tracking-[0.18em] text-muted">{title}</span>
      {/* Twelve columns: each palette sits on one row at any width. */}
      <div role="group" aria-label={title} className="grid max-w-96 grid-cols-12 gap-1.5">
        {colors.map((c) => (
          <button
            key={c.key}
            type="button"
            title={c.label}
            aria-label={c.label}
            aria-pressed={c.key === value}
            disabled={disabled}
            onClick={() => onPick(c.key)}
            className={`aspect-square w-full rounded-full border border-white/15 transition-transform focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-35 enabled:hover:scale-110 ${
              c.key === value ? "ring-2 ring-accent ring-offset-2 ring-offset-surface-raised" : "focus-visible:ring-2 focus-visible:ring-accent/50"
            }`}
            style={{ background: c.hex }}
          />
        ))}
      </div>
    </div>
  );
}

interface SwatchPickerProps {
  value: ColorKey;
  onPick: (key: ColorKey) => void;
  disabled?: boolean;
}

export function SwatchPicker({ value, onPick, disabled = false }: SwatchPickerProps) {
  return (
    <div className="space-y-2.5 px-1">
      <SwatchRow title="Natural" colors={NATURAL_COLORS} value={value} onPick={onPick} disabled={disabled} />
      <SwatchRow title="Dyed & supernatural" colors={DYED_COLORS} value={value} onPick={onPick} disabled={disabled} />
    </div>
  );
}
