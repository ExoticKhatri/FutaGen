/**
 * Hair concept · color layer: a base color, a pattern, and the pattern's
 * second color. Natural shades carry the colorist's depth level (1 black →
 * 10 lightest blonde); dyed and supernatural shades carry hue and lightness.
 */
import { LEN } from "./shape";

export type ColorKey =
  | "jet"
  | "softBlack"
  | "darkBrown"
  | "chestnut"
  | "auburn"
  | "copper"
  | "honey"
  | "ash"
  | "platinum"
  | "silver"
  | "white"
  | "crimson"
  | "rose"
  | "magenta"
  | "violet"
  | "indigo"
  | "blue"
  | "teal"
  | "emerald"
  | "acid"
  | "gold"
  | "ember"
  | "void";

interface ColorBase {
  key: ColorKey;
  label: string;
  hex: string;
  /** Words for the prompt. */
  prompt: string;
}

export interface NaturalColor extends ColorBase {
  natural: true;
  /** Colorist depth level, 1 black → 10 lightest blonde. */
  level: number;
  tone: string;
}

export interface DyedColor extends ColorBase {
  natural: false;
}

export type HairColor = NaturalColor | DyedColor;

const natural = (key: ColorKey, label: string, hex: string, prompt: string, level: number, tone: string): NaturalColor => ({
  key,
  label,
  hex,
  prompt,
  natural: true,
  level,
  tone,
});

const dyed = (key: ColorKey, label: string, hex: string, prompt: string): DyedColor => ({
  key,
  label,
  hex,
  prompt,
  natural: false,
});

export const NATURAL_COLORS: readonly HairColor[] = [
  natural("jet", "Jet black", "#0b0b0d", "jet black", 1, "neutral"),
  natural("softBlack", "Soft black", "#1d1714", "soft black", 2, "neutral"),
  natural("darkBrown", "Dark brown", "#3a2619", "dark brown", 3, "neutral"),
  natural("chestnut", "Chestnut", "#5e3b22", "chestnut brown", 4, "warm"),
  natural("auburn", "Auburn", "#7c2f1c", "auburn", 5, "red"),
  natural("copper", "Copper", "#b5532a", "bright copper red", 7, "copper"),
  natural("honey", "Honey blonde", "#b98d55", "honey blonde", 7, "gold"),
  natural("ash", "Ash blonde", "#bdb092", "ash blonde", 8, "ash"),
  natural("platinum", "Platinum", "#ece4d2", "platinum blonde", 10, "neutral"),
  natural("silver", "Silver", "#a7a9ae", "silver grey", 9, "ash grey, no warm pigment"),
  natural("white", "Snow white", "#f2f1ec", "snow white", 10, "no pigment at all"),
];

export const DYED_COLORS: readonly HairColor[] = [
  dyed("crimson", "Crimson", "#b3122e", "crimson"),
  dyed("rose", "Rose", "#e0569a", "rose pink"),
  dyed("magenta", "Magenta", "#c2179b", "magenta"),
  dyed("violet", "Violet", "#7b3fd1", "violet"),
  dyed("indigo", "Indigo", "#3a3fbf", "deep indigo"),
  dyed("blue", "Electric blue", "#1f8fff", "electric blue"),
  dyed("teal", "Teal", "#0fa3a3", "teal"),
  dyed("emerald", "Emerald", "#12a150", "emerald green"),
  dyed("acid", "Acid green", "#9be31b", "acid green"),
  dyed("gold", "Gold", "#d4a017", "bright gold"),
  dyed("ember", "Ember", "#e8641c", "ember orange"),
  dyed("void", "Void black", "#08060e", "void black that swallows light"),
];

export const ALL_COLORS: readonly HairColor[] = [...NATURAL_COLORS, ...DYED_COLORS];

/** Hue (0–359°) and lightness (0–100%) of a #rrggbb color. */
export function hslOf(hex: string): { hue: number; lightness: number } {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lightness = Math.round(((max + min) / 2) * 100);
  const d = max - min;
  if (d === 0) return { hue: 0, lightness };
  const raw = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { hue: Math.round((raw * 60 + 360) % 360), lightness };
}

const HUE_SCALE = "0° red · 60° yellow · 120° green · 180° cyan · 240° blue · 300° magenta";

/** The color's number, with the scale it sits on (left out when the prompt already gave it). */
export function colorScale(color: HairColor, withScale = true): string {
  if (color.natural) {
    const scale = withScale ? " on the colorist's scale (1 black → 10 lightest blonde)" : " (same scale)";
    return `depth level ${color.level} of 10${scale}, ${color.tone} tone`;
  }
  const { hue, lightness } = hslOf(color.hex);
  const scale = withScale ? ` (hue wheel: ${HUE_SCALE}; lightness 0% black → 100% white)` : " (same scales)";
  return `hue ${hue}° and lightness ${lightness}%${scale}`;
}

/** Short form for the UI. */
export function colorShort(color: HairColor): string {
  if (color.natural) return `level ${color.level}/10 · ${color.tone.split(",")[0]}`;
  const { hue, lightness } = hslOf(color.hex);
  return `hue ${hue}° · lightness ${lightness}%`;
}

// ── Pattern ───────────────────────────────────────────────────────────────
export type PatternKey = "solid" | "ombre" | "tips" | "streaks" | "split" | "underlayer" | "iridescent";

export interface PatternOption {
  key: PatternKey;
  label: string;
  minLength: number;
  /** Share of the hair the second color covers, 0–100. */
  coverage: number;
  /** Where the second color sits. */
  where: string;
  prompt: (base: string, second: string) => string;
}

export const PATTERNS: readonly PatternOption[] = [
  { key: "solid", label: "Solid", minLength: LEN.buzzed, coverage: 0, where: "one color throughout", prompt: (b) => `solid ${b}` },
  {
    key: "ombre",
    label: "Ombre",
    minLength: LEN.chin,
    coverage: 50,
    where: "a smooth gradient from root to tip",
    prompt: (b, s) => `${b} at the roots, fading smoothly into ${s} at the ends`,
  },
  {
    key: "tips",
    label: "Dipped tips",
    minLength: LEN.chin,
    coverage: 15,
    where: "the last ~15% of the length",
    prompt: (b, s) => `${b} with the ends dipped in ${s}`,
  },
  {
    key: "streaks",
    label: "Streaks",
    minLength: LEN.cropped,
    coverage: 20,
    where: "thin streaks spread evenly through it",
    prompt: (b, s) => `${b} with thin streaks of ${s} running through it`,
  },
  {
    key: "split",
    label: "Split dye",
    minLength: LEN.ear,
    coverage: 50,
    where: "one whole side, split at the part",
    prompt: (b, s) => `split down the middle, ${b} on one side and ${s} on the other`,
  },
  {
    key: "underlayer",
    label: "Underlayer",
    minLength: LEN.chin,
    coverage: 30,
    where: "a hidden layer underneath that shows when the hair moves",
    prompt: (b, s) => `${b} on top, with a hidden underlayer of ${s} that shows when it moves`,
  },
  {
    key: "iridescent",
    label: "Iridescent",
    minLength: LEN.cropped,
    coverage: 25,
    where: "a shimmer over the surface that shifts with the light",
    prompt: (b, s) => `${b} with an iridescent shimmer that shifts toward ${s} in the light`,
  },
];
