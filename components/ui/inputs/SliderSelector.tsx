"use client";

import { memo, type CSSProperties } from "react";

/** Width of the thumb, which the CSS below sets; tick labels are positioned against it. */
const THUMB_PX = 14;

const RANGE_CLASS = [
  "block h-1.5 w-full cursor-pointer appearance-none rounded-full outline-none disabled:cursor-not-allowed disabled:opacity-40",
  // Touch screens get a 24px target around the same 6px track; the negative margin keeps the layout.
  "bg-clip-content pointer-coarse:-my-[9px] pointer-coarse:h-6 pointer-coarse:py-[9px] pointer-coarse:rounded-[3px/12px]",
  "focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
  "[&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none",
  "[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-background",
  "[&::-webkit-slider-thumb]:bg-accent [&::-webkit-slider-thumb]:shadow-[0_0_10px_var(--accent-glow)]",
  "[&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:rounded-full",
  "[&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-background [&::-moz-range-thumb]:bg-accent",
].join(" ");

export interface Tick {
  value: number;
  label: string;
}

interface SliderSelectorProps {
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
  /** What the slider is, for screen readers. */
  ariaLabel: string;
  /** The value in words ("5'10\" · Tall"), read instead of the bare number. */
  valueText: string;
  /** Labels under the track; the one at the current value lights up. */
  ticks?: readonly Tick[];
  disabled?: boolean;
}

/** One value on a line: a native range input with a filled track and optional labels under it. */
export default memo(function SliderSelector({ min, max, value, onChange, ariaLabel, valueText, ticks = [], disabled = false }: SliderSelectorProps) {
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
    <div className="flex flex-col gap-1.5 px-1">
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
        style={{ backgroundImage: `linear-gradient(to right, var(--accent) ${percent}%, var(--border) ${percent}%)` }}
      />
      {ticks.length > 0 && (
        <div className="relative h-3" aria-hidden>
          {ticks.map((t) => (
            <span
              key={t.value}
              className={`absolute whitespace-nowrap text-[8px] transition-colors ${t.value === value ? "text-accent" : "text-muted/60"}`}
              style={tickPosition(t.value)}
            >
              {t.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
});
