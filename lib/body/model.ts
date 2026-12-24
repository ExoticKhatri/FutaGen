/**
 * Body system — the model. Pure data + maths, no React.
 *
 * Seven stored values, grouped into five controls. The rule that keeps every
 * control independent: only BUILD decides how much body there is. Height
 * only scales, silhouette is pure ratios, bust and glutes are measured
 * against the frame. Nothing double-encodes mass, so every combination of
 * values is a valid body and no label can disagree with the numbers.
 *
 * Values are stored exactly as the seed stores them (integers), so what the
 * controls show is always what the seed reproduces.
 */

import { lerp } from "./math";

/** Every continuous axis has 36 positions (0–35) = exactly one base36 seed char. */
export const AXIS_MAX = 35;

/** 4'0" – 9'0" in whole inches. */
export const HEIGHT_IN = { min: 48, max: 108 } as const;

/**
 * Ponderal index (kg/m³) = mass ÷ height³. Bodies grow in three dimensions,
 * so this is the number that stays constant when the same build is drawn
 * taller or shorter (BMI divides by height², which makes a 9 ft woman at a
 * "normal" BMI look starved). Mapped geometrically so every step of the
 * slider is an even visual change. 10 → 22 is BMI ≈ 17 → 37 at 5'6":
 * slim runway model to plus-size, both ends something image models draw well.
 */
export const PONDERAL = { min: 10, max: 22, reference: 13 } as const;

/** Front-view width ratios at the two ends of each silhouette axis. */
export const SHOULDER_HIP = { broadShoulders: 1.15, wideHips: 0.85 } as const;
export const WAIST_HIP = { full: 1.05, cinched: 0.62 } as const;

const INCH_TO_M = 0.0254;
const KG_TO_LB = 2.20462;

/** 5'6" — the height "BMI @ 5'6"" is quoted at. */
export const REFERENCE_HEIGHT_IN = 66;

/** The BMI a given ponderal index reads as on a 5'6" body (BMI = ponderal × height in metres). */
export function bmiAtReferenceHeight(ponderal: number): number {
  return ponderal * REFERENCE_HEIGHT_IN * INCH_TO_M;
}

export interface Named {
  label: string;
  /** Plain words for the image prompt — image models read words, not ratios. */
  prompt: string;
}

export interface HeightBand extends Named {
  /** Inclusive upper bound, in inches. */
  upTo: number;
}

// "Adult" is always said explicitly — short heights and small busts must
// never read as childlike to the image model.
export const HEIGHT_BANDS: readonly HeightBand[] = [
  { upTo: 59, label: "Petite", prompt: "a petite adult woman with a short, compact stature" },
  { upTo: 63, label: "Short", prompt: "a fairly short adult woman" },
  { upTo: 68, label: "Average", prompt: "an adult woman of average height" },
  { upTo: 74, label: "Tall", prompt: "a tall adult woman with long legs" },
  { upTo: 83, label: "Very Tall", prompt: "a very tall, statuesque adult woman with long limbs" },
  {
    upTo: Infinity,
    label: "Towering",
    // A lone figure on an empty background has nothing to compare against,
    // so at the extreme the camera angle is what sells the scale.
    prompt:
      "a towering, imposing adult woman with long limbs, framed from a slightly low camera angle that emphasises her great height",
  },
];

/** Rows top → bottom = muscular → soft. Columns left → right = light → heavy. */
export const BUILD_GRID: readonly (readonly Named[])[] = [
  [
    { label: "Lean & Shredded", prompt: "lean and shredded, with sharply defined muscles and visible abs" },
    { label: "Athletic", prompt: "athletic and toned, with clearly defined muscles" },
    { label: "Powerful", prompt: "powerful and heavily muscled, with thick, strong limbs" },
  ],
  [
    { label: "Slim & Toned", prompt: "slim and lightly toned" },
    { label: "Fit", prompt: "fit and healthy, with light muscle tone" },
    { label: "Thick & Sturdy", prompt: "thick and sturdy, solid and strong" },
  ],
  [
    { label: "Soft & Slight", prompt: "slender and soft, with delicate limbs" },
    { label: "Soft Average", prompt: "soft and average, with gentle curves" },
    { label: "Plush", prompt: "plush and plus-size, soft and full-figured" },
  ],
];

/**
 * Rows top → bottom = cinched → full waist. Columns = broad shoulders → wide
 * hips. Together the regions cover the body-shape categories the clothing
 * industry uses (FFIT), so any real silhouette has a name.
 */
export const SILHOUETTE_GRID: readonly (readonly Named[])[] = [
  [
    { label: "Top Hourglass", prompt: "a top-hourglass figure: shoulders slightly broader than her hips and a very narrow waist" },
    { label: "Hourglass", prompt: "an hourglass figure: balanced shoulders and hips with a very narrow waist" },
    { label: "Bottom Hourglass", prompt: "a bottom-hourglass figure: hips wider than her shoulders and a very narrow waist" },
  ],
  [
    { label: "Inverted Triangle", prompt: "an inverted-triangle figure: broad shoulders, narrower hips and a defined waist" },
    { label: "Soft Hourglass", prompt: "a soft hourglass figure: balanced shoulders and hips with a gently defined waist" },
    { label: "Pear", prompt: "a pear-shaped figure: wide hips, narrower shoulders and a defined waist" },
  ],
  [
    { label: "V-Shape", prompt: "a V-shaped figure: broad shoulders, a straight waist and narrow hips" },
    { label: "Rectangle", prompt: "a straight, rectangular figure: shoulders, waist and hips of similar width" },
    { label: "Triangle", prompt: "a triangle figure: hips much wider than her shoulders and a straight waist" },
  ],
  [
    { label: "Apple", prompt: "an apple-shaped figure: broad shoulders and a full midsection" },
    { label: "Oval", prompt: "an oval figure: a full, rounded midsection with balanced shoulders and hips" },
    { label: "Diamond", prompt: "a diamond-shaped figure: a full midsection, narrow shoulders and hips close to her waist width" },
  ],
];

/** Relative to her own frame, like a cup size — never adds mass. */
export const BUST: readonly Named[] = [
  { label: "Flat", prompt: "a flat chest" },
  { label: "Small", prompt: "a small bust" },
  { label: "Medium", prompt: "a medium bust" },
  { label: "Full", prompt: "a full bust" },
  { label: "Large", prompt: "a large bust" },
  { label: "Very Large", prompt: "a very large bust" },
];

export const GLUTES: readonly Named[] = [
  { label: "Flat", prompt: "flat glutes" },
  { label: "Modest", prompt: "modest glutes" },
  { label: "Rounded", prompt: "rounded glutes" },
  { label: "Full", prompt: "full, round glutes" },
  { label: "Very Full", prompt: "very full, prominent glutes" },
];

export interface BodyValues {
  /** 48–108 inches */
  heightIn: number;
  /** 0–35, light → heavy (height-normalised) */
  mass: number;
  /** 0–35, soft → muscular: what the mass is made of */
  muscle: number;
  /** 0–35, broad shoulders → wide hips */
  balance: number;
  /** 0–35, full → cinched */
  waist: number;
  /** index into BUST */
  bust: number;
  /** index into GLUTES */
  glutes: number;
}

/** One lock per control. Build locks mass + muscle together, silhouette locks balance + waist. */
export type BodyControl = "height" | "build" | "silhouette" | "bust" | "glutes";

/** Starting body: an average-height, fit hourglass. */
export const DEFAULT_BODY: BodyValues = { heightIn: 66, mass: 14, muscle: 18, balance: 18, waist: 30, bust: 3, glutes: 2 };

/**
 * Centre of the reroll bell curve for each value — "where most rolls land".
 * Bust and glutes are on a continuous 0 → option-count scale where each
 * option owns one unit: bust 3 sits between Medium and Full, glutes 2.5 is
 * the middle of Rounded.
 */
export const TYPICAL = { heightIn: 66, mass: 14, muscle: 18, balance: 18, waist: 22, bust: 3, glutes: 2.5 } as const;

export interface GridCell extends Named {
  row: number;
  col: number;
}

/** The named region an (x, y) position falls in. Each region spans an equal share of the axis. */
export function cellAt(grid: readonly (readonly Named[])[], x: number, y: number): GridCell {
  const rows = grid.length;
  const cols = grid[0].length;
  const col = Math.min(cols - 1, Math.floor((x / AXIS_MAX) * cols));
  const row = Math.min(rows - 1, Math.floor((1 - y / AXIS_MAX) * rows));
  return { ...grid[row][col], row, col };
}

export interface BodyMetrics {
  heightCm: number;
  ponderal: number;
  kg: number;
  lb: number;
  /**
   * The BMI this build would have at 5'6". Real BMI stops describing how a
   * body looks at very short or very tall heights (a proportionally scaled
   * 9 ft athlete has a "BMI" over 50), so this is the one shown and sent on.
   */
  bmiAtReference: number;
  /** 0–100 — the muscle side of the muscle : fat split */
  musclePct: number;
  shoulderHip: number;
  waistHip: number;
  heightBand: HeightBand;
  build: GridCell;
  silhouette: GridCell;
}

export function deriveMetrics(b: BodyValues): BodyMetrics {
  const heightM = b.heightIn * INCH_TO_M;
  const ponderal = PONDERAL.min * (PONDERAL.max / PONDERAL.min) ** (b.mass / AXIS_MAX);
  const kg = ponderal * heightM ** 3;
  return {
    heightCm: Math.round(heightM * 100),
    ponderal,
    kg,
    lb: Math.round(kg * KG_TO_LB),
    bmiAtReference: bmiAtReferenceHeight(ponderal),
    musclePct: Math.round((b.muscle / AXIS_MAX) * 100),
    shoulderHip: lerp(SHOULDER_HIP.broadShoulders, SHOULDER_HIP.wideHips, b.balance / AXIS_MAX),
    waistHip: lerp(WAIST_HIP.full, WAIST_HIP.cinched, b.waist / AXIS_MAX),
    heightBand: HEIGHT_BANDS.find((band) => b.heightIn <= band.upTo) ?? HEIGHT_BANDS[2],
    build: cellAt(BUILD_GRID, b.mass, b.muscle),
    silhouette: cellAt(SILHOUETTE_GRID, b.balance, b.waist),
  };
}

export function feetInches(totalInches: number): string {
  return `${Math.floor(totalInches / 12)}'${totalInches % 12}"`;
}
