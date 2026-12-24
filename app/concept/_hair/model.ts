/**
 * Hair concept · the values one character's hair is made of, and the single
 * rule between them: length gates what can show. Every other pair of
 * controls is independent: any combination is valid.
 */
import { ALL_COLORS, PATTERNS, type ColorKey, type HairColor, type PatternKey, type PatternOption } from "./color";
import { LEN, LENGTHS } from "./shape";
import {
  DETAILS,
  FRINGES,
  STYLES,
  byKey,
  type DetailKey,
  type FringeKey,
  type Option,
  type StyleKey,
  type StyleOption,
} from "./styling";
import { MATERIALS, MOTIONS, TRANSFORMS, type MaterialKey, type MaterialOption, type TransformStop } from "./uncanny";
import type { Named } from "@/lib/body/model";

export interface HairValues {
  /** LENGTHS index */
  length: number;
  /** CURLS index */
  curl: number;
  /** 0–AXIS_MAX, flat → huge */
  volume: number;
  /** 0–AXIS_MAX, neat → wild */
  order: number;
  /** SHEENS index */
  sheen: number;
  style: StyleKey;
  fringe: FringeKey;
  details: readonly DetailKey[];
  color: ColorKey;
  pattern: PatternKey;
  second: ColorKey;
  material: MaterialKey;
  /** TRANSFORMS index */
  transform: number;
  /** MOTIONS index */
  motion: number;
}

export type HairControl =
  | "length"
  | "curl"
  | "body"
  | "sheen"
  | "style"
  | "fringe"
  | "details"
  | "color"
  | "pattern"
  | "material"
  | "transform"
  | "motion";

export const CONTROL_LABELS: Readonly<Record<HairControl, string>> = {
  length: "Length",
  curl: "Curl",
  body: "Volume · order",
  sheen: "Sheen",
  style: "Style",
  fringe: "Fringe & part",
  details: "Details",
  color: "Base color",
  pattern: "Pattern",
  material: "Material",
  transform: "Transformation",
  motion: "Motion",
};

export const DEFAULT_HAIR: HairValues = {
  length: 9,
  curl: 4,
  volume: 16,
  order: 13,
  sheen: 2,
  style: "loose",
  fringe: "curtain",
  details: [],
  color: "softBlack",
  pattern: "solid",
  second: "crimson",
  material: "hair",
  transform: 4,
  motion: 1,
};

/** The one dependency: the shortest length (LENGTHS index) at which each control can show. */
export const CONTROL_MIN_LENGTH: Readonly<Record<HairControl, number>> = {
  length: LEN.bald,
  color: LEN.buzzed,
  style: LEN.buzzed,
  curl: LEN.cropped,
  body: LEN.cropped,
  sheen: LEN.cropped,
  fringe: LEN.cropped,
  details: LEN.cropped,
  pattern: LEN.cropped,
  material: LEN.cropped,
  transform: LEN.cropped,
  motion: LEN.ear,
};

export const shows = (control: HairControl, length: number): boolean => length >= CONTROL_MIN_LENGTH[control];

const fits = (option: { minLength: number }, length: number): boolean => length >= option.minLength;

/** What actually gets drawn: stored values that the current length allows. */
export interface ResolvedHair {
  style: StyleOption;
  /** The chosen style needs more length, so it is worn loose for now. */
  styleFellBack: boolean;
  fringe: Option<FringeKey> | null;
  details: readonly Option<DetailKey>[];
  color: HairColor | null;
  pattern: PatternOption;
  second: HairColor;
  material: MaterialOption | null;
  transform: TransformStop | null;
  motion: Named | null;
}

export function resolveHair(h: HairValues): ResolvedHair {
  const chosenStyle = byKey(STYLES, h.style);
  const styleFits = fits(chosenStyle, h.length);
  const fringe = byKey(FRINGES, h.fringe);
  const pattern = byKey(PATTERNS, h.pattern);
  const material = byKey(MATERIALS, h.material);
  const transformed = shows("material", h.length) && material.key !== "hair";

  return {
    style: styleFits ? chosenStyle : STYLES[0],
    styleFellBack: !styleFits && h.length > LEN.bald,
    fringe: shows("fringe", h.length) && fits(fringe, h.length) ? fringe : null,
    details: shows("details", h.length)
      ? DETAILS.filter((d) => h.details.includes(d.key) && fits(d, h.length))
      : [],
    color: shows("color", h.length) ? byKey(ALL_COLORS, h.color) : null,
    pattern: shows("pattern", h.length) && fits(pattern, h.length) ? pattern : PATTERNS[0],
    second: byKey(ALL_COLORS, h.second),
    material: transformed ? material : null,
    transform: transformed ? TRANSFORMS[h.transform] : null,
    motion: shows("motion", h.length) ? MOTIONS[h.motion] : null,
  };
}

export interface LengthGate {
  length: string;
  items: readonly string[];
}

/** Everything that needs a minimum length, grouped by that length, for the explainer. */
export function lengthGates(): readonly LengthGate[] {
  const controls = (Object.keys(CONTROL_MIN_LENGTH) as HairControl[])
    .filter((c) => c !== "length" && c !== "style")
    .map((c) => [CONTROL_MIN_LENGTH[c], CONTROL_LABELS[c]] as const);
  const options = [
    ...STYLES.filter((s) => s.minLength > CONTROL_MIN_LENGTH.style),
    ...FRINGES.filter((f) => f.minLength > CONTROL_MIN_LENGTH.fringe),
    ...DETAILS.filter((d) => d.minLength > CONTROL_MIN_LENGTH.details),
    ...PATTERNS.filter((p) => p.minLength > CONTROL_MIN_LENGTH.pattern),
  ].map((o) => [o.minLength, o.label] as const);
  const entries = [...controls, ...options];
  const mins = [...new Set(entries.map(([min]) => min))].sort((a, b) => a - b);
  return mins.map((min) => ({
    length: LENGTHS[min].label,
    items: entries.filter(([m]) => m === min).map(([, label]) => label),
  }));
}
