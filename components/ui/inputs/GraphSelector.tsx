"use client";

import { memo, useId, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { clamp, clamp01, gridCellAt } from "@/utils/math";

type Axis = readonly [low: string, high: string];

interface GraphSelectorProps {
  /** The named regions, rows top to bottom and columns left to right; every region spans an equal share of the axis. */
  cells?: readonly (readonly { label: string }[])[];
  /** A picture that fills the graph and shows what each point means; the end labels are then only read out. Memoise it. */
  backdrop?: ReactNode;
  /** Both axes run 0..steps; the position snaps to whole steps. */
  steps: number;
  x: number;
  y: number;
  onChange: (x: number, y: number) => void;
  /** End labels: left/right under the graph, down/up above and below it. */
  xAxis: Axis;
  yAxis: Axis;
  /** Makes the dot a white ring around this colour, like the thumb of a colour slider. */
  dotColour?: string;
  /** A reference position drawn as a dashed ring (e.g. where most random rolls land). */
  marker?: { x: number; y: number; title: string };
  /** What the graph is, for screen readers. */
  ariaLabel: string;
  /** The position in words, read instead of the bare number. */
  valueText: string;
  disabled?: boolean;
}

const KEY_MOVES: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
};

/** Cells and the dot share an area inset from the graph's edge, so a dot in a corner is never clipped. */
const INSET_PX = 8;

/** Places a marker at (x, y) steps inside the inset area. */
const markerAt = (x: number, y: number, steps: number): CSSProperties => ({
  left: `calc(${INSET_PX}px + (100% - ${2 * INSET_PX}px) * ${x / steps})`,
  top: `calc(${INSET_PX}px + (100% - ${2 * INSET_PX}px) * ${1 - y / steps})`,
});

/** The named regions; the one under the dot lights up. */
function Regions({ cells, x, y, steps }: { cells: readonly (readonly { label: string }[])[]; x: number; y: number; steps: number }) {
  const rows = cells.length;
  const cols = cells[0].length;
  const active = gridCellAt(rows, cols, x, y, steps);
  return (
    <div
      className="absolute grid overflow-hidden rounded-md"
      style={{ inset: INSET_PX, gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}
    >
      {cells.flatMap((row, r) =>
        row.map((cell, c) => (
          <div
            key={cell.label}
            className={`flex items-start justify-center px-1 pt-1.5 text-center text-[8px] font-bold uppercase leading-tight tracking-[0.12em] transition-colors ${
              c < cols - 1 ? "border-r border-border/50" : ""
            } ${r < rows - 1 ? "border-b border-border/50" : ""} ${
              r === active.row && c === active.col ? "bg-accent/10 text-accent" : "text-muted/40"
            }`}
          >
            {cell.label}
          </div>
        ))
      )}
    </div>
  );
}

/**
 * Two independent values on one surface. Every point is valid, it snaps to whole steps, and the
 * named region under the dot is the label to read out. Drag, tap, or arrow keys (Shift = 5 steps).
 */
export default memo(function GraphSelector({ cells, backdrop, steps, x, y, onChange, xAxis, yAxis, dotColour, marker, ariaLabel, valueText, disabled = false }: GraphSelectorProps) {
  const hintId = useId();

  const pickAt = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const fx = (e.clientX - rect.left - INSET_PX) / (rect.width - 2 * INSET_PX);
    const fy = 1 - (e.clientY - rect.top - INSET_PX) / (rect.height - 2 * INSET_PX);
    onChange(Math.round(clamp01(fx) * steps), Math.round(clamp01(fy) * steps));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const move = KEY_MOVES[e.key];
    if (!move || disabled) return;
    e.preventDefault();
    const step = e.shiftKey ? 5 : 1;
    onChange(clamp(x + move[0] * step, 0, steps), clamp(y + move[1] * step, 0, steps));
  };

  return (
    <div className="space-y-1 px-1">
      <span id={hintId} className="sr-only">
        Arrow keys move the point; hold Shift to move 5 steps. Left and right set {xAxis[0]} to {xAxis[1]}; up and down set {yAxis[0]} to {yAxis[1]}.
      </span>
      {!backdrop && <div className="text-[8px] uppercase tracking-[0.15em] text-muted">↑ {yAxis[1]}</div>}
      <div
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={steps}
        aria-valuenow={x}
        aria-valuetext={valueText}
        aria-roledescription="two-dimensional slider"
        aria-describedby={hintId}
        onKeyDown={onKeyDown}
        onPointerDown={(e) => {
          if (disabled || e.button !== 0) return; // left button, touch or pen
          e.currentTarget.setPointerCapture(e.pointerId);
          pickAt(e);
        }}
        onPointerMove={(e) => {
          if (!disabled && e.currentTarget.hasPointerCapture(e.pointerId)) pickAt(e);
        }}
        className={`relative w-full touch-none select-none rounded-lg border border-border bg-background/40 outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${disabled ? "cursor-not-allowed opacity-40" : "cursor-crosshair"}`}
        style={{ aspectRatio: "5 / 4" }}
      >
        {backdrop}
        {cells && <Regions cells={cells} x={x} y={y} steps={steps} />}
        {marker && (
          <div
            title={marker.title}
            className="pointer-events-none absolute h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-foreground/15"
            style={markerAt(marker.x, marker.y, steps)}
          />
        )}
        <div
          className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 ${
            dotColour ? "size-4 border-white shadow-[0_0_0_1.5px_rgb(0_0_0/0.6)]" : "size-3.5 border-background bg-accent shadow-[0_0_12px_var(--accent-glow)]"
          }`}
          style={{ ...markerAt(x, y, steps), backgroundColor: dotColour }}
        />
      </div>
      {!backdrop && (
        <div className="flex justify-between text-[8px] uppercase tracking-[0.15em] text-muted">
          <span>← {xAxis[0]}</span>
          <span>↓ {yAxis[0]}</span>
          <span>{xAxis[1]} →</span>
        </div>
      )}
    </div>
  );
});
