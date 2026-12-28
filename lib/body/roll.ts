import { clamp } from "@/utils/math";
import { AXIS_MAX, BUST, GLUTES, HEIGHT_IN, TYPICAL, type BodyControl, type BodyValues } from "./model";

type Random = () => number;

/** Mean of three uniforms: a bell curve on [0, 1]. */
const bell = (random: Random) => (random() + random() + random()) / 3;

/**
 * A sample on [min, max] that peaks at `typical`. Each side of the bell is
 * stretched to its own end, so both extremes stay reachable even when
 * `typical` is off-centre. `focus` > 1 pulls rolls closer to `typical`,
 * < 1 spreads them out — the range is never cut either way.
 */
function rollAround(random: Random, typical: number, min: number, max: number, focus: number): number {
  const z = (bell(random) - 0.5) * 2;
  const shaped = Math.sign(z) * Math.abs(z) ** focus;
  const value = shaped < 0 ? typical + shaped * (typical - min) : typical + shaped * (max - typical);
  return clamp(value, min, max);
}

/** Picks one of `count` options, each owning an equal-width slice of [0, count]. */
function rollOption(random: Random, typical: number, count: number, focus: number): number {
  return Math.min(count - 1, Math.floor(rollAround(random, typical, 0, count, focus)));
}

/**
 * How tightly each value clusters around typical. Height's range is long on
 * the tall side, so it is held close (most rolls 4'11"–6'10", 7 ft+ about
 * 1 in 25). Shape values are spread wider so every named build and
 * silhouette turns up regularly instead of "Fit" dominating.
 */
const FOCUS = { height: 1.6, shape: 0.75, feature: 0.8 } as const;

/** Rerolls every unlocked control. Locked controls keep their current values. */
export function rollBody(current: BodyValues, locked: ReadonlySet<BodyControl>, random: Random = Math.random): BodyValues {
  const keep = (control: BodyControl) => locked.has(control);
  const shape = (typical: number) => Math.round(rollAround(random, typical, 0, AXIS_MAX, FOCUS.shape));
  return {
    heightIn: keep("height")
      ? current.heightIn
      : Math.round(rollAround(random, TYPICAL.heightIn, HEIGHT_IN.min, HEIGHT_IN.max, FOCUS.height)),
    mass: keep("build") ? current.mass : shape(TYPICAL.mass),
    muscle: keep("build") ? current.muscle : shape(TYPICAL.muscle),
    balance: keep("silhouette") ? current.balance : shape(TYPICAL.balance),
    waist: keep("silhouette") ? current.waist : shape(TYPICAL.waist),
    bust: keep("bust") ? current.bust : rollOption(random, TYPICAL.bust, BUST.length, FOCUS.feature),
    glutes: keep("glutes") ? current.glutes : rollOption(random, TYPICAL.glutes, GLUTES.length, FOCUS.feature),
  };
}
