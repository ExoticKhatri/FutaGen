/**
 * What the body controls say: labels, axis names, tick marks and screen-reader text.
 * Kept out of the component so the panel is just layout and wiring.
 */

import { BUST, GLUTES, type Named } from "./model";

interface TickMark {
  value: number;
  label: string;
}

/** One tick per option; each option's index is its value. */
const ticksFromNames = (names: readonly Named[]): readonly TickMark[] =>
  names.map((n, i) => ({ value: i, label: n.label }));

export const HEIGHT_TICKS: readonly TickMark[] = [4, 5, 6, 7, 8, 9].map((ft) => ({ value: ft * 12, label: `${ft}'` }));
export const BUST_TICKS = ticksFromNames(BUST);
export const GLUTE_TICKS = ticksFromNames(GLUTES);

/** Tooltip on the dashed ring that marks the reroll centre. */
export const TYPICAL_TITLE = "Where most rerolls land";

export const BUILD_AXES = { x: ["Light", "Heavy"], y: ["More fat", "More muscle"] } as const;
export const SILHOUETTE_AXES = { x: ["Broad shoulders", "Wide hips"], y: ["Full waist", "Cinched waist"] } as const;

export const ARIA = {
  height: "Height",
  build: "Build: left and right for mass, up and down for muscle versus fat",
  silhouette: "Silhouette: left and right for shoulders versus hips, up and down for waist",
  bust: "Bust, relative to frame",
  glutes: "Glutes, relative to frame",
} as const;
