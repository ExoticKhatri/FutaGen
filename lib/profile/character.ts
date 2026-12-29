import { isObject } from "@/utils/guards";
import { DEFAULT_SEED, isSeed, randomSeed } from "./looks";
import { METER_IDS, STEP_MAX, stepOf, type MeterId, type Meters } from "./meters";

export const MAX_CAST = 10;

export interface Character {
  /** How she is. */
  meters: Meters;
  /** What she looks like. */
  seed: string;
}

type Locks = ReadonlySet<MeterId>;
type Random = () => number;

export const DEFAULT_METERS: Meters = {
  force: 2, social: 1, warmth: 4, openness: 2, intent: 3, appetite: 3, dirtyTalk: 3, jealousy: 0, humour: 3, polish: 1, ego: 2, chaos: 3, demon: 2,
};

export const DEFAULT_CHARACTER: Character = { meters: DEFAULT_METERS, seed: DEFAULT_SEED };

/** How many meters sit at one end. They make her someone; a demon with every meter in the middle is nobody. */
const EXTREMES = { min: 3, max: 4 } as const;

const between = (min: number, max: number, random: Random): number => min + Math.floor(random() * (max - min + 1));

/** `count` different items, in random order. */
function draw<T>(items: readonly T[], count: number, random: Random): T[] {
  if (count === 0 || items.length === 0) return [];
  const index = between(0, items.length - 1, random);
  return [items[index], ...draw(items.filter((_, i) => i !== index), count - 1, random)];
}

/** A new demon: a few meters at one end, the rest somewhere between. Locked meters stay. */
export function rollMeters(current: Meters, locks: Locks, random: Random = Math.random): Meters {
  const free = METER_IDS.filter((id) => !locks.has(id));
  const extreme = new Set(draw(free, between(EXTREMES.min, EXTREMES.max, random), random));
  const roll = (id: MeterId): number => {
    if (locks.has(id)) return current[id];
    return extreme.has(id) ? between(0, 1, random) * STEP_MAX : between(1, STEP_MAX - 1, random);
  };
  return Object.fromEntries(METER_IDS.map((id) => [id, roll(id)])) as Record<MeterId, number>;
}

/** A new demon with new looks; locked meters stay. */
export const rollCharacter = (current: Character, locks: Locks): Character => ({ meters: rollMeters(current.meters, locks), seed: randomSeed() });

/** Several demons at once. Locked meters are the same for all of them. */
export const rollCast = (count: number, current: Character, locks: Locks): Character[] =>
  Array.from({ length: count }, () => rollCharacter(current, locks));

/** Her extreme meters in words: what stands out about her. */
export const standouts = (meters: Meters): { meter: MeterId; label: string }[] =>
  METER_IDS.filter((id) => meters[id] === 0 || meters[id] === STEP_MAX).map((id) => ({ meter: id, label: stepOf(id, meters[id]).label }));

/** The same in one line, or "Balanced". */
export const summary = (meters: Meters): string =>
  standouts(meters)
    .map(({ label }) => label)
    .join(" · ") || "Balanced";

/** Checks meters that came from the browser. */
export const isMeters = (value: unknown): value is Meters =>
  isObject(value) &&
  METER_IDS.every((id) => {
    const step = value[id];
    return typeof step === "number" && Number.isInteger(step) && step >= 0 && step <= STEP_MAX;
  });

/** Checks a character that came from the browser. */
export const isCharacter = (value: unknown): value is Character => isObject(value) && isMeters(value.meters) && isSeed(value.seed);
