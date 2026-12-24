"use client";

import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from "react";
import { Lock, LockOpen } from "lucide-react";
import { clamp, clamp01 } from "@/lib/body/math";
import { AXIS_MAX, cellAt, type Named } from "@/lib/body/model";

// ── Lockable block ───────────────────────────────────────────────────────
interface ControlBlockProps {
  label: string;
  value: string;
  locked: boolean;
  onToggleLock: () => void;
  disabled?: boolean;
  children: ReactNode;
}

/** One control with its own lock — same lock language as the trait dropdowns. */
export function ControlBlock({ label, value, locked, onToggleLock, disabled = false, children }: ControlBlockProps) {
  return (
    <div
      className={`space-y-3 rounded-xl border p-3 transition-colors ${
        locked ? "border-accent/30 bg-accent/5" : "border-border bg-surface-raised/60"
      }`}
    >
      <div className="flex items-center justify-between gap-2 pl-1">
        <span className={`text-[9px] font-bold uppercase tracking-[0.2em] ${locked ? "text-accent/70" : "text-muted"}`}>
          {label}
        </span>
        <div className="flex min-w-0 items-center gap-2">
          <span className={`truncate font-mono text-[11px] ${locked ? "text-accent/90" : "text-foreground/90"}`}>{value}</span>
          <button
            type="button"
            onClick={onToggleLock}
            disabled={disabled}
            aria-pressed={locked}
            aria-label={locked ? `Unlock ${label}` : `Lock ${label}`}
            title={locked ? "Unlock — reroll may change this" : "Lock — reroll keeps this"}
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${
              locked
                ? "border-accent/30 bg-accent/10 text-accent"
                : "border-border text-muted hover:border-accent/30 hover:bg-accent/5 hover:text-accent"
            }`}
          >
            {locked ? <Lock size={11} /> : <LockOpen size={11} />}
          </button>
        </div>
      </div>
      {children}
    </div>
  );
}

// ── 1D slider ─────────────────────────────────────────────────────────────
const THUMB_PX = 14;

const RANGE_CLASS = [
  "block h-1.5 w-full cursor-pointer appearance-none rounded-full outline-none disabled:cursor-not-allowed disabled:opacity-40",
  "focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
  "[&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none",
  "[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-background",
  "[&::-webkit-slider-thumb]:bg-accent [&::-webkit-slider-thumb]:shadow-[0_0_10px_var(--accent-glow)]",
  "[&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:rounded-full",
  "[&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-background [&::-moz-range-thumb]:bg-accent",
].join(" ");

export interface Tick {
  value: number;
  label: string;
}

interface RangeTrackProps {
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
  ariaLabel: string;
  valueText: string;
  ticks?: readonly Tick[];
  disabled?: boolean;
}

export function RangeTrack({ min, max, value, onChange, ariaLabel, valueText, ticks = [], disabled = false }: RangeTrackProps) {
  const percent = ((value - min) / (max - min)) * 100;
  // End labels hug the track's edges so they never spill out; the rest
  // centre on the thumb, whose centre travels THUMB_PX/2 in from each end.
  const tickPosition = (v: number): CSSProperties => {
    if (v === min) return { left: 0 };
    if (v === max) return { right: 0 };
    const p = (v - min) / (max - min);
    return { left: `calc(${p * 100}% + ${(0.5 - p) * THUMB_PX}px)`, transform: "translateX(-50%)" };
  };

  return (
    <div className="space-y-1.5 px-1">
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-valuetext={valueText}
        className={RANGE_CLASS}
        style={{ background: `linear-gradient(to right, var(--accent) ${percent}%, var(--border) ${percent}%)` }}
      />
      {ticks.length > 0 && (
        <div className="relative h-3" aria-hidden>
          {ticks.map((t) => (
            <span
              key={t.value}
              className={`absolute whitespace-nowrap text-[8px] transition-colors ${
                t.value === value ? "text-accent" : "text-muted/60"
              }`}
              style={tickPosition(t.value)}
            >
              {t.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ── 2D pad ────────────────────────────────────────────────────────────────
type Axis = readonly [low: string, high: string];

interface XYPadProps {
  grid: readonly (readonly Named[])[];
  /** 0–AXIS_MAX */
  x: number;
  /** 0–AXIS_MAX */
  y: number;
  typical: { x: number; y: number };
  onChange: (x: number, y: number) => void;
  xAxis: Axis;
  yAxis: Axis;
  ariaLabel: string;
  valueText: string;
  disabled?: boolean;
}

const KEY_MOVES: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
};

/** Cells and the dot share an area inset from the pad's edge, so a dot in a corner is never clipped. */
const PAD_INSET_PX = 8;

const toStep = (fraction: number) => Math.round(clamp01(fraction) * AXIS_MAX);

/** Places a marker at (x, y) steps inside the inset area. */
const markerAt = (x: number, y: number): CSSProperties => ({
  left: `calc(${PAD_INSET_PX}px + (100% - ${2 * PAD_INSET_PX}px) * ${x / AXIS_MAX})`,
  top: `calc(${PAD_INSET_PX}px + (100% - ${2 * PAD_INSET_PX}px) * ${1 - y / AXIS_MAX})`,
});

/**
 * Two independent axes on one surface. Every point is valid, it snaps to
 * the same 36 steps the seed stores, and the named region under the dot is
 * exactly the label the prompt receives. Drag, tap, or arrow keys
 * (Shift = 5 steps).
 */
export function XYPad({ grid, x, y, typical, onChange, xAxis, yAxis, ariaLabel, valueText, disabled = false }: XYPadProps) {
  const active = cellAt(grid, x, y);
  const rows = grid.length;
  const cols = grid[0].length;

  const pickAt = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const fx = (e.clientX - rect.left - PAD_INSET_PX) / (rect.width - 2 * PAD_INSET_PX);
    const fy = 1 - (e.clientY - rect.top - PAD_INSET_PX) / (rect.height - 2 * PAD_INSET_PX);
    onChange(toStep(fx), toStep(fy));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const move = KEY_MOVES[e.key];
    if (!move || disabled) return;
    e.preventDefault();
    const step = e.shiftKey ? 5 : 1;
    onChange(clamp(x + move[0] * step, 0, AXIS_MAX), clamp(y + move[1] * step, 0, AXIS_MAX));
  };

  return (
    <div className="space-y-1 px-1">
      <div className="text-[8px] uppercase tracking-[0.15em] text-muted">↑ {yAxis[1]}</div>
      <div
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={AXIS_MAX}
        aria-valuenow={x}
        aria-valuetext={valueText}
        onKeyDown={onKeyDown}
        onPointerDown={(e) => {
          if (disabled) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          pickAt(e);
        }}
        onPointerMove={(e) => {
          if (!disabled && e.currentTarget.hasPointerCapture(e.pointerId)) pickAt(e);
        }}
        className={`relative w-full touch-none select-none rounded-lg border border-border bg-background/40 outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${disabled ? "cursor-not-allowed opacity-40" : "cursor-crosshair"}`}
        style={{ aspectRatio: `${cols * 1.5} / ${rows}` }}
      >
        <div
          className="absolute grid overflow-hidden rounded-md"
          style={{
            inset: PAD_INSET_PX,
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gridTemplateRows: `repeat(${rows}, 1fr)`,
          }}
        >
          {grid.flatMap((row, r) =>
            row.map((cell, c) => {
              const isActive = r === active.row && c === active.col;
              return (
                <div
                  key={cell.label}
                  className={`flex items-start justify-center px-1 pt-1.5 text-center text-[8px] font-bold uppercase leading-tight tracking-[0.12em] transition-colors ${
                    c < cols - 1 ? "border-r border-border/50" : ""
                  } ${r < rows - 1 ? "border-b border-border/50" : ""} ${
                    isActive ? "bg-accent/10 text-accent" : "text-muted/40"
                  }`}
                >
                  {cell.label}
                </div>
              );
            })
          )}
        </div>
        <div
          title="Where most rerolls land"
          className="pointer-events-none absolute h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-foreground/15"
          style={markerAt(typical.x, typical.y)}
        />
        <div
          className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-accent shadow-[0_0_12px_var(--accent-glow)]"
          style={markerAt(x, y)}
        />
      </div>
      <div className="flex justify-between text-[8px] uppercase tracking-[0.15em] text-muted">
        <span>← {xAxis[0]}</span>
        <span>↓ {yAxis[0]}</span>
        <span>{xAxis[1]} →</span>
      </div>
    </div>
  );
}

// ── Readout ───────────────────────────────────────────────────────────────
export function Stats({ items }: { items: readonly (readonly [string, string])[] }) {
  return (
    <dl className="flex flex-wrap gap-x-3 gap-y-1 px-1 font-mono text-[10px]">
      {items.map(([k, v]) => (
        <div key={k} className="flex items-baseline gap-1.5">
          <dt className="text-muted">{k}</dt>
          <dd className="text-accent">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
