/**
 * Hair concept · looks built only from the controls, to show that today's
 * fixed hair titles (and new ones) are just combinations of settings.
 */
import { DEFAULT_HAIR, type HairValues } from "./model";

export interface HairPreset {
  label: string;
  /** The current hair title this rebuilds, if there is one. */
  was?: string;
  values: HairValues;
}

const look = (label: string, was: string | undefined, values: Partial<HairValues>): HairPreset => ({
  label,
  was,
  values: { ...DEFAULT_HAIR, ...values },
});

const NATURAL = { material: "hair", motion: 0 } as const;

export const PRESETS: readonly HairPreset[] = [
  look("Hime cut", "Long Straight", {
    ...NATURAL,
    length: 9, curl: 0, volume: 6, order: 3, sheen: 3, style: "loose", fringe: "blunt", details: ["sidelocks"], color: "jet", pattern: "solid",
  }),
  look("Twin tails", "Twin Tails", {
    ...NATURAL,
    length: 10, curl: 1, volume: 18, order: 12, sheen: 3, style: "twinTails", fringe: "blunt", details: ["ahoge"], color: "teal", pattern: "solid", motion: 1,
  }),
  look("Ojou drills", undefined, {
    ...NATURAL,
    length: 8, curl: 6, volume: 20, order: 8, sheen: 3, style: "drills", fringe: "sideSwept", details: [], color: "honey", pattern: "solid",
  }),
  look("Pixie", "Pixie Cut", {
    ...NATURAL,
    length: 2, curl: 1, volume: 12, order: 18, sheen: 2, style: "loose", fringe: "sideSwept", details: [], color: "platinum", pattern: "solid",
  }),
  look("Afro", "Afro", {
    ...NATURAL,
    length: 5, curl: 11, volume: 34, order: 16, sheen: 1, style: "loose", fringe: "sweptBack", details: [], color: "softBlack", pattern: "solid",
  }),
  look("Space buns", "Space Buns", {
    ...NATURAL,
    length: 7, curl: 3, volume: 18, order: 20, sheen: 2, style: "spaceBuns", fringe: "wispy", details: [], color: "rose", pattern: "ombre", second: "blue",
  }),
  look("Undercut", "Undercut", {
    ...NATURAL,
    length: 4, curl: 2, volume: 22, order: 28, sheen: 2, style: "loose", fringe: "sidePart", details: ["shavedSide"], color: "acid", pattern: "tips", second: "jet",
  }),
  look("Messy bun", "Messy Bun", {
    ...NATURAL,
    length: 8, curl: 4, volume: 24, order: 31, sheen: 1, style: "bun", fringe: "curtain", details: [], color: "chestnut", pattern: "solid",
  }),
  look("Locs", "Dreadlocks", {
    ...NATURAL,
    length: 9, curl: 10, volume: 22, order: 12, sheen: 1, style: "locs", fringe: "sweptBack", details: [], color: "softBlack", pattern: "tips", second: "gold",
  }),
  look("Medusa", undefined, {
    length: 7, curl: 6, volume: 28, order: 26, sheen: 3, style: "loose", fringe: "sweptBack", details: [], color: "emerald", pattern: "solid",
    material: "snakes", transform: 4, motion: 4,
  }),
  look("Flame tail", "Flame Hair", {
    length: 8, curl: 5, volume: 28, order: 27, sheen: 2, style: "highTail", fringe: "sweptBack", details: [], color: "ember", pattern: "ombre", second: "crimson",
    material: "flames", transform: 3, motion: 3,
  }),
  look("Silk threads", undefined, {
    length: 15, curl: 0, volume: 8, order: 6, sheen: 4, style: "loose", fringe: "blunt", details: [], color: "white", pattern: "solid",
    material: "silk", transform: 4, motion: 1,
  }),
  look("Ink tendrils", "Ink Tendril Hair", {
    length: 13, curl: 4, volume: 18, order: 20, sheen: 4, style: "loose", fringe: "centerPart", details: ["overEye"], color: "void", pattern: "solid",
    material: "ink", transform: 2, motion: 3,
  }),
  look("Starlight", "Starlight Hair", {
    length: 11, curl: 3, volume: 16, order: 10, sheen: 3, style: "halfUp", fringe: "curtain", details: [], color: "indigo", pattern: "ombre", second: "violet",
    material: "starlight", transform: 3, motion: 3,
  }),
  look("Living shadow", "Living Shadow Hair", {
    length: 16, curl: 5, volume: 26, order: 30, sheen: 0, style: "loose", fringe: "centerPart", details: [], color: "void", pattern: "solid",
    material: "shadow", transform: 4, motion: 4,
  }),
  look("Crystal bob", "Crystal Shard Hair", {
    length: 4, curl: 0, volume: 10, order: 4, sheen: 4, style: "loose", fringe: "blunt", details: [], color: "teal", pattern: "iridescent", second: "violet",
    material: "crystal", transform: 1, motion: 0,
  }),
];

/** Same settings, key by key (details compared as a set). */
export function sameHair(a: HairValues, b: HairValues): boolean {
  const keys = Object.keys(a) as (keyof HairValues)[];
  return keys.every((k) =>
    k === "details"
      ? a.details.length === b.details.length && a.details.every((d) => b.details.includes(d))
      : a[k] === b[k]
  );
}
