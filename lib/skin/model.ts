import { clamp, gridCellAt } from "@/utils/math";
import { featureColour, skinColour, type Colour } from "./colour";
import { BANDS, FEATURES, GLOWS, HARDNESS_FROM, SURFACES, type FeatureOption } from "./options";

/** Every sliding value runs 0..35, so each fits in one base36 seed character. */
export const STEP_MAX = 35;

/**
 * What the seed stores. Colour is stored as a position inside the range the score allows, not as a
 * finished colour, so the same position is a human tone at a low score and can be any hue at a high one.
 */
export interface SkinValues {
  uncanny: number;
  hue: number;
  saturation: number;
  lightness: number;
  hardness: number;
  gloss: number;
  feature: number;
  featureColour: number;
  zone: number;
  glow: number;
}

export interface ResolvedSkin {
  score: number;
  band: (typeof BANDS)[number];
  colour: Colour;
  hardness: number;
  gloss: number;
  surface: (typeof SURFACES)[number][number];
  /** The one special feature; 0 is none. */
  feature: number;
  featureOption: FeatureOption;
  featureColour: Colour;
  zone: number;
  glow: number;
  /** Whether the feature is drawn in its own colour rather than the skin's. */
  usesFeatureColour: boolean;
}

export const scoreOf = (uncanny: number): number => Math.round((uncanny / STEP_MAX) * 100);

/** The lowest slider step that reaches a score. */
export const stepForScore = (score: number): number => {
  const step = Math.floor((score / 100) * STEP_MAX);
  return scoreOf(step) >= score ? step : step + 1;
};

const lastReached = (options: readonly { from: number }[], score: number): number =>
  options.reduce((last, option, i) => (option.from <= score ? i : last), 0);

const surfaceCell = (hardness: number, gloss: number) =>
  gridCellAt(SURFACES.length, SURFACES[0].length, hardness, gloss, STEP_MAX);

const hardnessNeeds = (hardness: number): number => HARDNESS_FROM[surfaceCell(hardness, 0).col];

/** The hardest step the score allows. */
export function hardestAt(score: number): number {
  const columns = HARDNESS_FROM.length;
  const last = HARDNESS_FROM.filter((from) => from <= score).length;
  return Math.ceil((last * STEP_MAX) / columns) - (last === columns ? 0 : 1);
}

/** The lowest score a set of values needs. Values left out need nothing. */
export const scoreNeeded = ({ hardness = 0, feature = 0, glow = 0 }: Partial<SkinValues>): number =>
  Math.max(hardnessNeeds(hardness), FEATURES[feature].from, GLOWS[glow].from);

/** The stored values with everything stranger than the score taken out. */
export function settle(v: SkinValues): SkinValues {
  const score = scoreOf(v.uncanny);
  return {
    ...v,
    hardness: Math.min(v.hardness, hardestAt(score)),
    feature: FEATURES[v.feature].from <= score ? v.feature : 0,
    glow: Math.min(v.glow, lastReached(GLOWS, score)),
  };
}

/** Turns stored values into the skin she really has. */
export function resolveSkin(stored: SkinValues): ResolvedSkin {
  const v = settle(stored);
  const score = scoreOf(v.uncanny);
  const cell = surfaceCell(v.hardness, v.gloss);
  const surface = SURFACES[cell.row][cell.col];
  const featureOption: FeatureOption = FEATURES[v.feature];

  return {
    score,
    band: BANDS[lastReached(BANDS, score)],
    colour: skinColour(v, score, STEP_MAX),
    hardness: v.hardness,
    gloss: v.gloss,
    surface,
    feature: v.feature,
    featureOption,
    featureColour: featureColour(v.featureColour),
    zone: v.zone,
    glow: v.glow,
    usesFeatureColour: v.feature > 0 && (!featureOption.natural || v.glow > 0),
  };
}

/** Raises the score when a hand-picked option needs more than it has; never lowers it. */
export const raiseTo = (v: SkinValues, needed: number): SkinValues => ({
  ...v,
  uncanny: clamp(Math.max(v.uncanny, stepForScore(needed)), 0, STEP_MAX),
});
