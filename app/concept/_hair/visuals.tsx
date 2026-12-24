"use client";

import type { CSSProperties } from "react";
import type { HairValues, ResolvedHair } from "./model";
import { LENGTHS } from "./shape";

// ── Curl glyph: one strand drawn in the selected pattern ─────────────────
const GLYPH_W = 168;
const GLYPH_H = 28;
const MID = GLYPH_H / 2;

/** [amplitude, wavelength] for 1A–2C: a sine that deepens and tightens. */
const WAVES: readonly (readonly [number, number])[] = [
  [0, 84],
  [0.7, 84],
  [1.8, 64],
  [3.2, 50],
  [5.2, 38],
  [7.6, 30],
];
/** [advance per turn, loop radius] for 3A–4A: a looping (prolate) cycloid. */
const LOOPS: readonly (readonly [number, number])[] = [
  [3.2, 9],
  [2.4, 7],
  [1.6, 5],
  [1.0, 3.6],
];
/** [amplitude, tooth width] for 4B–4C: sharp Z-bends. */
const ZIGZAGS: readonly (readonly [number, number])[] = [
  [6, 4],
  [7, 3],
];

const pt = (x: number, y: number): string => `${x.toFixed(1)},${y.toFixed(1)}`;

function curlPoints(step: number): string {
  if (step < WAVES.length) {
    const [amp, wavelength] = WAVES[step];
    return Array.from({ length: GLYPH_W + 1 }, (_, x) => pt(x, MID + amp * Math.sin((x / wavelength) * 2 * Math.PI))).join(" ");
  }
  if (step < WAVES.length + LOOPS.length) {
    const [advance, radius] = LOOPS[step - WAVES.length];
    const turns = Math.ceil(GLYPH_W / advance / 0.12);
    return Array.from({ length: turns }, (_, i) => i * 0.12)
      .map((t) => [radius + advance * t - radius * Math.sin(t), MID - radius * Math.cos(t)] as const)
      .filter(([x]) => x <= GLYPH_W)
      .map(([x, y]) => pt(x, y))
      .join(" ");
  }
  const [amp, tooth] = ZIGZAGS[step - WAVES.length - LOOPS.length];
  return Array.from({ length: Math.floor(GLYPH_W / tooth) + 1 }, (_, i) => pt(i * tooth, MID + (i % 2 === 0 ? -amp : amp))).join(" ");
}

export function CurlGlyph({ step, dim = false }: { step: number; dim?: boolean }) {
  return (
    <svg
      viewBox={`0 0 ${GLYPH_W} ${GLYPH_H}`}
      className={`h-7 w-full transition-opacity ${dim ? "opacity-30" : ""}`}
      aria-hidden
    >
      <polyline
        points={curlPoints(step)}
        fill="none"
        stroke="var(--accent)"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ── Strand map: where the ends fall on her body, painted with the pattern ─
const STRIP_MAX_PCT = 125;
const REFERENCE_CM = { short: 167.6, tall: 274.3 } as const; // 5'6" and 9'0"
const STRIP_TICKS = [
  { pct: 13, label: "chin" },
  { pct: 38, label: "waist" },
  { pct: 72, label: "knee" },
  { pct: 100, label: "floor" },
] as const;

const at = (pct: number): string => `${(pct / STRIP_MAX_PCT) * 100}%`;

/** Mixed light and dark lines so the hatch reads on platinum and on void black alike. */
const HATCH =
  "repeating-linear-gradient(135deg, rgba(255,255,255,0.8) 0 1.5px, rgba(0,0,0,0.55) 1.5px 3px, transparent 3px 8px)";
const LOCK_LINES =
  "repeating-linear-gradient(to bottom, transparent 0 5px, rgba(255,255,255,0.8) 5px 6.5px, rgba(0,0,0,0.55) 6.5px 8px, transparent 8px 13px)";

function patternFill(r: ResolvedHair): string {
  const base = r.color?.hex ?? "transparent";
  const second = r.second.hex;
  switch (r.pattern.key) {
    case "ombre":
      return `linear-gradient(to right, ${base} 15%, ${second} 95%)`;
    case "tips":
      return `linear-gradient(to right, ${base} 80%, ${second} 88%)`;
    case "streaks":
      return `repeating-linear-gradient(to bottom, ${base} 0 6px, ${second} 6px 8px)`;
    case "split":
      return `linear-gradient(to bottom, ${base} 50%, ${second} 50%)`;
    case "underlayer":
      return `linear-gradient(to bottom, ${base} 62%, ${second} 62%)`;
    case "iridescent":
      return `linear-gradient(100deg, ${base} 0%, ${second} 30%, ${base} 55%, ${second} 80%, ${base} 100%)`;
    default:
      return base;
  }
}

function materialOverlay(r: ResolvedHair): CSSProperties | null {
  if (!r.transform) return null;
  if (r.transform.scattered) return { left: 0, right: 0, backgroundImage: LOCK_LINES };
  return { left: `${100 - r.transform.pct}%`, right: 0, backgroundImage: HATCH };
}

function caption(pct: number): string {
  if (pct === 0) return "No hair.";
  const cm = (ref: number) => Math.round((pct / 100) * ref);
  const reach = `${cm(REFERENCE_CM.short)} cm on a 5'6" body, ${cm(REFERENCE_CM.tall)} cm on a 9' body`;
  if (pct > 100) return `Longer than she is tall: ${pct}% of her height (${reach}); the last ${pct - 100}% lies on the ground.`;
  return `Ends ${pct}% of her height below the crown: ${reach}. Same landmark at any height.`;
}

export function HairStrip({ hair, resolved }: { hair: HairValues; resolved: ResolvedHair }) {
  const stop = LENGTHS[hair.length];
  const overlay = materialOverlay(resolved);

  return (
    <figure className="space-y-1.5">
      <div className="relative h-12 overflow-hidden rounded-lg border border-border bg-background/50">
        <div
          className="absolute inset-y-0 right-0 bg-[repeating-linear-gradient(90deg,var(--border)_0_1px,transparent_1px_6px)] opacity-60"
          style={{ left: at(100) }}
          title="Past the floor: trails on the ground"
        />
        {STRIP_TICKS.map((t) => (
          <div key={t.label} className="absolute inset-y-0 w-px bg-border" style={{ left: at(t.pct) }} />
        ))}
        {stop.pct > 0 ? (
          <div
            className="absolute inset-y-2.5 left-0 overflow-hidden rounded-r-full shadow-[0_0_14px_var(--accent-glow)] ring-1 ring-inset ring-white/25 transition-[width] duration-300"
            style={{ width: at(stop.pct), background: patternFill(resolved), minWidth: 2 }}
          >
            {overlay && <div className="absolute inset-y-0" style={overlay} />}
          </div>
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-[10px] uppercase tracking-[0.2em] text-muted">
            bald
          </span>
        )}
      </div>
      <div className="relative h-3 text-[8px] uppercase tracking-[0.12em] text-muted" aria-hidden>
        <span className="absolute left-0">crown</span>
        {STRIP_TICKS.map((t) => (
          <span key={t.label} className="absolute -translate-x-1/2" style={{ left: at(t.pct) }}>
            {t.label}
          </span>
        ))}
      </div>
      <figcaption className="space-y-1.5 px-0.5 text-[10px] leading-snug text-muted">
        <p>{caption(stop.pct)}</p>
        <StripLegend resolved={resolved} />
      </figcaption>
    </figure>
  );
}

function LegendKey({ fill, label }: { fill: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="h-2.5 w-4 rounded-sm border border-white/15" style={{ background: fill }} />
      {label}
    </span>
  );
}

function StripLegend({ resolved: r }: { resolved: ResolvedHair }) {
  if (!r.color) return null;
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1">
      <LegendKey fill={r.color.hex} label={r.color.label} />
      {r.pattern.key !== "solid" && (
        <LegendKey fill={r.second.hex} label={`${r.second.label} · ${r.pattern.label.toLowerCase()} ${r.pattern.coverage}%`} />
      )}
      {r.material && r.transform && (
        <LegendKey
          fill={`${r.transform.scattered ? LOCK_LINES : HATCH}, #444`}
          label={`${r.material.label} · ${r.transform.label.toLowerCase()} ${r.transform.pct}%`}
        />
      )}
    </div>
  );
}
