import { FEATURES, GLOWS, HARDNESS_FROM, ZONES } from "./options";
import { scoreNeeded, scoreOf, settle, stepForScore, STEP_MAX, type SkinValues } from "./model";

export type Random = () => number;

/** What can be locked against a reroll. */
export const SKIN_CONTROLS = ["uncanny", "colour", "surface", "feature", "zone", "featureColour", "glow"] as const;
export type SkinControl = (typeof SKIN_CONTROLS)[number];

const step = (random: Random): number => Math.floor(random() * (STEP_MAX + 1));

/** How much likelier the strangest option in reach is than a plain one, so a high score also looks like one. */
const STRANGE_PULL = 3;

/** Picks an option the score allows, leaning towards the ones that need most of it. Returns its index. */
function pickInReach(random: Random, options: readonly { from: number }[], score: number, skip: (index: number) => boolean = () => false): number {
  const weights = options.map((option, i) =>
    option.from > score || skip(i) ? 0 : 1 + (STRANGE_PULL * option.from) / Math.max(score, 1)
  );
  const total = weights.reduce((sum, w) => sum + w, 0);
  let left = random() * total;
  const found = weights.findIndex((w) => (left -= w) < 0);
  return Math.max(found, 0);
}

function rollHardness(random: Random, score: number): number {
  const column = pickInReach(random, HARDNESS_FROM.map((from) => ({ from })), score);
  const width = STEP_MAX / HARDNESS_FROM.length;
  return Math.ceil(column * width + random() * (width - 1));
}

/** Chance of a special feature, and of it glowing, at score 0 and at score 100. */
const FEATURE_CHANCE = [0.4, 0.9] as const;
const GLOW_CHANCE = [0, 0.6] as const;

const happens = (random: Random, [low, high]: readonly [number, number], score: number): boolean =>
  random() < low + ((high - low) * score) / 100;

type Feature = Pick<SkinValues, "feature" | "featureColour" | "zone" | "glow">;

function rollFeature(random: Random, score: number): Feature {
  const isNone = (index: number) => index === 0;
  return {
    feature: happens(random, FEATURE_CHANCE, score) ? pickInReach(random, FEATURES, score, isNone) : 0,
    featureColour: step(random),
    zone: Math.floor(random() * ZONES.length),
    glow: happens(random, GLOW_CHANCE, score) ? pickInReach(random, GLOWS, score, isNone) : 0,
  };
}

/** Rerolls every unlocked control: the score first, then everything else within what it allows. */
export function rollSkin(current: SkinValues, locked: ReadonlySet<SkinControl>, random: Random = Math.random): SkinValues {
  const keep = (control: SkinControl) => locked.has(control);
  const v = settle(current);

  const kept: Partial<SkinValues> = {
    ...(keep("colour") && { hue: v.hue, saturation: v.saturation, lightness: v.lightness }),
    ...(keep("surface") && { hardness: v.hardness, gloss: v.gloss }),
    ...(keep("feature") && { feature: v.feature }),
    ...(keep("zone") && { zone: v.zone }),
    ...(keep("featureColour") && { featureColour: v.featureColour }),
    ...(keep("glow") && { glow: v.glow }),
  };
  // The mean of two rolls: the middle is likeliest, but both ends turn up regularly.
  const rolled = Math.round((step(random) + step(random)) / 2);
  const uncanny = keep("uncanny") ? v.uncanny : Math.max(stepForScore(scoreNeeded(kept)), rolled);
  const score = scoreOf(uncanny);

  return {
    uncanny,
    hue: step(random),
    saturation: step(random),
    lightness: step(random),
    hardness: rollHardness(random, score),
    gloss: step(random),
    ...rollFeature(random, score),
    ...kept,
  };
}
