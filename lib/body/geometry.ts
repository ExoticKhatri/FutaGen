/**
 * Turns body values into SVG paths for a front and a side silhouette.
 *
 * The front view uses the silhouette ratios exactly (shoulder : hip and
 * waist : hip), so the drawn shape always matches the archetype label.
 * Mass scales width and depth; muscle vs fat only changes limbs, belly,
 * thigh gap and muscle definition. Height only scales the whole drawing.
 *
 * All y values are fractions of H (0 = crown, 1 = soles).
 */

import { clamp01, lerp } from "./math";
import { AXIS_MAX, BUST, GLUTES, PONDERAL, type BodyMetrics, type BodyValues } from "./model";

type Pt = readonly [number, number];

export interface Ellipse {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

export interface FigureParams {
  /** Figure height in SVG units, soles to crown */
  H: number;
  /** Width factor from mass (1 = reference build) */
  width: number;
  /** 0 → 1, how far above the reference mass the body is */
  heaviness: number;
  /** 0 (all fat) → 1 (all muscle) */
  muscle: number;
  shoulderHip: number;
  waistHip: number;
  /** 0 → 1 */
  bust: number;
  /** 0 → 1 */
  glutes: number;
}

export function figureParamsFor(body: BodyValues, metrics: BodyMetrics, H: number): FigureParams {
  const muscle = body.muscle / AXIS_MAX;
  // At a fixed height, width grows with √mass (width and depth both grow).
  // At equal mass, fat takes ~15% more room than muscle, so soft bodies read wider.
  const width = Math.sqrt(metrics.ponderal / PONDERAL.reference) * Math.sqrt(1 + 0.15 * (0.5 - muscle));
  return {
    H,
    width,
    heaviness: clamp01((metrics.ponderal - PONDERAL.reference) / (PONDERAL.max - PONDERAL.reference)),
    muscle,
    shoulderHip: metrics.shoulderHip,
    waistHip: metrics.waistHip,
    bust: body.bust / (BUST.length - 1),
    glutes: body.glutes / (GLUTES.length - 1),
  };
}

const mirror = (pts: readonly Pt[]): Pt[] => pts.map(([x, y]) => [-x, y] as const).reverse();

/** Closed Catmull-Rom spline through landmark points → smooth SVG path. */
function smoothPath(points: readonly Pt[]): string {
  const n = points.length;
  const at = (i: number) => points[(i + n) % n];
  const f = (v: number) => v.toFixed(1);
  const segments = points.map((_, i) => {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    return `C ${f(c1[0])} ${f(c1[1])}, ${f(c2[0])} ${f(c2[1])}, ${f(p2[0])} ${f(p2[1])}`;
  });
  return `M ${f(points[0][0])} ${f(points[0][1])} ${segments.join(" ")} Z`;
}

/** Scales fractional landmarks (x in units, y as a fraction of H) to SVG units. */
const scaleY = (pts: readonly Pt[], H: number): Pt[] => pts.map(([x, y]) => [x, y * H] as const);

export interface FrontShape {
  torso: string;
  arms: readonly [string, string];
  abs: string;
  absOpacity: number;
  bustLine: string;
  bustOpacity: number;
  horns: string;
  head: Ellipse;
}

export function frontView(p: FigureParams): FrontShape {
  const { H, width: s, muscle, shoulderHip, waistHip, bust, heaviness } = p;
  const fat = 1 - muscle;
  const softHeavy = heaviness * fat;
  const rs = Math.sqrt(s);

  // Silhouette ratios applied verbatim — the drawn shape IS the archetype.
  const hip = 0.1 * H * s;
  const shoulder = hip * shoulderHip;
  const waist = hip * waistHip;
  const chest = lerp(waist, shoulder, 0.8) + H * 0.005 * bust * rs;
  const neck = H * 0.026 * rs * (0.92 + 0.18 * muscle);

  // Legs: composition only. Soft + heavy closes the thigh gap, muscle fills calves.
  const kneeC = hip * 0.44;
  const knee = H * 0.027 * s * (0.95 + 0.1 * muscle);
  const calf = H * 0.03 * s * (0.88 + 0.24 * muscle) + H * 0.004 * softHeavy;
  const ankle = H * 0.014 * rs;
  const ankleC = Math.max(kneeC * 0.82, ankle + H * 0.008);
  const thighGap = Math.max(H * 0.002, H * 0.016 * (1 - heaviness * (0.55 + 0.45 * fat)));

  const right = scaleY(
    [
      [neck, 0.125],
      [neck * 1.12, 0.15],
      [lerp(neck, shoulder, 0.6), 0.165],
      [shoulder, 0.19],
      [lerp(shoulder, chest, 0.7), 0.228],
      [chest, 0.27],
      [lerp(chest, waist, 0.55), 0.322],
      [waist, 0.375],
      [lerp(waist, hip, 0.75), 0.43],
      [hip, 0.48],
      [lerp(hip, kneeC + knee, 0.16 - 0.08 * softHeavy), 0.56],
      [lerp(hip, kneeC + knee, 0.5 - 0.1 * softHeavy), 0.65],
      [kneeC + knee, 0.74],
      [ankleC + calf, 0.82],
      [ankleC + ankle, 0.95],
      [ankleC + ankle * 1.5, 1],
      [ankleC - ankle * 1.1, 1],
      [ankleC - ankle, 0.95],
      [Math.max(H * 0.004, ankleC - calf * 0.8), 0.83],
      [Math.max(H * 0.004, kneeC - knee), 0.74],
      [thighGap, 0.6],
    ],
    H
  );
  const torso = smoothPath([...right, [0, 0.508 * H], ...mirror(right)]);

  // Arms hang just clear of the waist and hips, so wide hips push them out.
  const upperArm = H * 0.02 * s * (0.84 + 0.36 * muscle + 0.12 * softHeavy);
  const foreArm = upperArm * 0.8;
  const gap = H * 0.01;
  const capX = shoulder - upperArm * 0.2;
  const elbowX = Math.max(capX + H * 0.004, waist + upperArm + gap);
  const wristX = Math.max(elbowX + H * 0.002, hip + foreArm + gap * 0.5);
  const arm = scaleY(
    [
      [capX - upperArm * 0.5, 0.168],
      [capX + upperArm * (0.95 + 0.3 * muscle), 0.198],
      [elbowX + upperArm * 0.85, 0.36],
      [wristX + foreArm * 0.62, 0.49],
      [wristX + foreArm * 0.8, 0.545],
      [wristX + foreArm * 0.1, 0.585],
      [wristX - foreArm * 0.7, 0.545],
      [wristX - foreArm * 0.62, 0.49],
      [elbowX - upperArm * 0.8, 0.36],
      [capX - upperArm * 0.8, 0.24],
    ],
    H
  );

  // Ab lines need both: high muscle AND low fat cover.
  const absOpacity = clamp01((muscle - 0.55) * 3) * (1 - 0.75 * heaviness);
  const absW = waist * 0.3;
  const abs = [
    `M 0 ${0.305 * H} L 0 ${0.445 * H}`,
    ...[0.33, 0.365, 0.4].map((y) => `M ${-absW} ${y * H} Q 0 ${(y + 0.008) * H} ${absW} ${y * H}`),
  ].join(" ");

  const bustR = H * (0.014 + 0.019 * bust) * rs;
  const bustX = chest * 0.5;
  const bustY = 0.272 * H + bustR * 0.35;
  const bustLine = [1, -1]
    .map((d) => `M ${d * bustX - bustR} ${bustY} A ${bustR} ${bustR * 0.8} 0 0 0 ${d * bustX + bustR} ${bustY}`)
    .join(" ");

  const horns = [1, -1]
    .map(
      (d) =>
        `M ${d * 0.02 * H} ${0.02 * H} Q ${d * 0.058 * H} ${-0.002 * H} ${d * 0.068 * H} ${-0.045 * H} ` +
        `Q ${d * 0.044 * H} ${-0.008 * H} ${d * 0.032 * H} ${0.032 * H} Z`
    )
    .join(" ");

  return {
    torso,
    arms: [smoothPath(arm), smoothPath(mirror(arm))],
    abs,
    absOpacity,
    bustLine,
    bustOpacity: bust > 0 ? 0.3 + 0.5 * bust : 0,
    horns,
    head: { cx: 0, cy: 0.064 * H, rx: 0.046 * H, ry: 0.062 * H },
  };
}

export interface SideShape {
  body: string;
  horn: string;
  head: Ellipse;
}

/** Profile facing right (+x is her front): shows depth — bust, belly, glutes. */
export function sideView(p: FigureParams): SideShape {
  const { H, width: s, muscle, bust, glutes, heaviness } = p;
  const fat = 1 - muscle;
  const softHeavy = heaviness * fat;
  const rs = Math.sqrt(s);

  const d = H * 0.066 * s; // torso half-depth
  const bustProj = H * (0.004 + 0.03 * bust) * rs;
  const belly = H * 0.05 * softHeavy; // muscular bodies stay flat at any mass
  const gluteProj = H * (0.008 + 0.03 * glutes) * rs;
  const thigh = H * 0.042 * s * (0.94 + 0.12 * muscle) + H * 0.006 * softHeavy;
  const calf = H * 0.03 * s * (0.88 + 0.3 * muscle);
  const neck = H * 0.024 * rs * (0.92 + 0.18 * muscle);

  const outline = scaleY(
    [
      [neck * 1.05, 0.128],
      [d * 0.6, 0.168],
      [d * 0.76, 0.215],
      [d * 0.76 + bustProj, 0.268],
      [d * 0.68 + bustProj * 0.25 + belly * 0.25, 0.31],
      [d * 0.6 + belly * 0.65, 0.37],
      [d * 0.64 + belly, 0.42],
      [d * 0.58 + belly * 0.45, 0.48],
      [thigh * 0.95, 0.56],
      [thigh * 0.8, 0.64],
      [H * 0.024 * rs, 0.74],
      [H * 0.022 * rs, 0.83],
      [H * 0.016, 0.95],
      [H * 0.075, 0.99],
      [H * 0.07, 1],
      [-H * 0.026, 1],
      [-H * 0.022, 0.95],
      [-calf, 0.82],
      [-H * 0.026 * rs, 0.74],
      [-thigh * 0.92, 0.62],
      [-(d * 0.6 + gluteProj * 0.5), 0.545],
      [-(d * 0.66 + gluteProj), 0.49],
      [-(d * 0.62 + gluteProj * 0.3), 0.44],
      [-(d * 0.5), 0.385],
      [-(d * 0.64), 0.29],
      [-(d * 0.66), 0.205],
      [-neck * 0.95, 0.128],
    ],
    H
  );

  return {
    body: smoothPath(outline),
    horn:
      `M ${-0.004 * H} ${0.014 * H} Q ${-0.028 * H} ${-0.04 * H} ${-0.072 * H} ${-0.03 * H} ` +
      `Q ${-0.034 * H} ${-0.012 * H} ${-0.022 * H} ${0.026 * H} Z`,
    head: { cx: 0.008 * H, cy: 0.064 * H, rx: 0.052 * H, ry: 0.062 * H },
  };
}
