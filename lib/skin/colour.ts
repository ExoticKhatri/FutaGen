import { clamp01, lerp } from "@/utils/math";

export interface Hsl {
  h: number;
  s: number;
  l: number;
}

export interface Colour extends Hsl {
  hex: string;
  name: string;
}

interface Range {
  min: number;
  max: number;
}

/** The colours open to a score: hue in degrees (may run past 0 or 360), the others in percent. */
export interface Gamut {
  hue: Range;
  saturation: Range;
  lightness: Range;
}

/** Real skin sits in a narrow band of orange, from very light to very dark. */
const HUMAN: Gamut = { hue: { min: 18, max: 34 }, saturation: { min: 24, max: 46 }, lightness: { min: 18, max: 88 } };
/** Any hue at all, centred on the human band so raising the score widens it both ways. */
const ANY: Gamut = { hue: { min: -154, max: 206 }, saturation: { min: 0, max: 100 }, lightness: { min: 5, max: 96 } };

/** Up to the first score the colours stay human; from the second on every colour is open. */
const OPENS = { from: 15, to: 70 } as const;

const between = (a: Range, b: Range, t: number): Range => ({ min: lerp(a.min, b.min, t), max: lerp(a.max, b.max, t) });

export function gamutAt(score: number): Gamut {
  const t = clamp01((score - OPENS.from) / (OPENS.to - OPENS.from));
  return {
    hue: between(HUMAN.hue, ANY.hue, t),
    saturation: between(HUMAN.saturation, ANY.saturation, t),
    lightness: between(HUMAN.lightness, ANY.lightness, t),
  };
}

export const wrapHue = (degrees: number): number => ((degrees % 360) + 360) % 360;

function hslToHex({ h, s, l }: Hsl): string {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    const value = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(value * 255).toString(16).padStart(2, "0");
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`.toUpperCase();
}

export const css = ({ h, s, l }: Hsl): string => `hsl(${h} ${s}% ${l}%)`;

/** Each name covers hues up to its own limit; past the last one it is red again. */
const HUE_NAMES = [
  [12, "red"], [38, "orange"], [52, "amber"], [66, "yellow"], [92, "lime"], [150, "green"], [172, "jade"],
  [192, "teal"], [212, "sky blue"], [245, "blue"], [268, "indigo"], [290, "violet"], [318, "magenta"], [345, "rose"],
] as const;

const LIGHTNESS_WORDS = [[16, "near-black"], [32, "deep"], [46, "dark"], [64, ""], [80, "light"], [101, "pale"]] as const;
const NATURAL_NAMES = [[24, "deep ebony brown"], [36, "dark brown"], [48, "brown"], [60, "warm tan"], [72, "golden beige"], [82, "light peach"], [101, "fair ivory"]] as const;
const GREY_NAMES = [[14, "black"], [32, "charcoal"], [55, "grey"], [78, "ash grey"], [101, "chalk white"]] as const;

type Steps = readonly (readonly [number, string])[];
const wordFor = (steps: Steps, value: number, past: string): string => steps.find(([limit]) => value < limit)?.[1] ?? past;

function nameOf({ h, s, l }: Hsl): string {
  if (s < 12) return wordFor(GREY_NAMES, l, "white");
  if (h >= 12 && h <= 40 && s <= 65) return wordFor(NATURAL_NAMES, l, "fair");
  const tone = wordFor(LIGHTNESS_WORDS, l, "");
  const muted = s < 35 ? "muted " : "";
  return `${tone ? `${tone} ` : ""}${muted}${wordFor(HUE_NAMES, h, "red")}`;
}

const toColour = (hsl: Hsl, name = nameOf(hsl)): Colour => ({ ...hsl, hex: hslToHex(hsl), name });

/** The skin colour at a position inside what the score allows. */
export function skinColour(at: { hue: number; saturation: number; lightness: number }, score: number, steps: number): Colour {
  const gamut = gamutAt(score);
  const pick = ({ min, max }: Range, step: number) => Math.round(lerp(min, max, step / steps));
  return toColour({
    h: wrapHue(pick(gamut.hue, at.hue)),
    s: pick(gamut.saturation, at.saturation),
    l: pick(gamut.lightness, at.lightness),
  });
}

const SATURATION_STOPS = 6;

/** The same colour from its weakest to its strongest saturation. */
export const saturationHexes = (at: { hue: number; lightness: number }, score: number, steps: number): string[] =>
  Array.from({ length: SATURATION_STOPS + 1 }, (_, i) => skinColour({ ...at, saturation: (i / SATURATION_STOPS) * steps }, score, steps).hex);

/** Inks and metals that no hue can give. They come before the hues on the slider. */
const NEUTRALS: readonly Colour[] = [
  toColour({ h: 220, s: 12, l: 8 }, "black"),
  toColour({ h: 40, s: 30, l: 92 }, "bone white"),
  toColour({ h: 210, s: 8, l: 74 }, "silver"),
  toColour({ h: 43, s: 74, l: 52 }, "gold"),
  toColour({ h: 20, s: 58, l: 46 }, "copper"),
  toColour({ h: 8, s: 48, l: 68 }, "rose gold"),
];
const HUE_COUNT = 30;

/** Every feature colour, by slider step. */
export const FEATURE_COLOURS: readonly Colour[] = [
  ...NEUTRALS,
  ...Array.from({ length: HUE_COUNT }, (_, i) => {
    const h = (i * 360) / HUE_COUNT;
    return toColour({ h, s: 85, l: 55 }, `vivid ${wordFor(HUE_NAMES, h, "red")}`);
  }),
];

export const featureColour = (step: number): Colour => FEATURE_COLOURS[step];
