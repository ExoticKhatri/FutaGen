import { FEATURES, GLOWS, ZONES } from "./options";
import { STEP_MAX, type SkinValues } from "./model";

/**
 * Skin block of a seed: 9 base36 characters.
 *
 *   U H S L D G F C P
 *   │ │ │ │ │ │ │ │ └ where the feature is, and its glow
 *   │ │ │ │ │ │ │ └── feature colour
 *   │ │ │ │ │ │ └──── special feature
 *   │ │ │ │ └─┴────── hardness, gloss
 *   │ └─┴─┴────────── hue, saturation, lightness
 *   └──────────────── uncanny
 *
 * Like the body block, values wrap, so ANY 9 base36 characters are a valid skin.
 */
const FIELDS = [
  ["uncanny", STEP_MAX + 1],
  ["hue", STEP_MAX + 1],
  ["saturation", STEP_MAX + 1],
  ["lightness", STEP_MAX + 1],
  ["hardness", STEP_MAX + 1],
  ["gloss", STEP_MAX + 1],
  ["feature", FEATURES.length],
  ["featureColour", STEP_MAX + 1],
] as const satisfies readonly (readonly [keyof SkinValues, number])[];

export const SKIN_BLOCK_LENGTH = FIELDS.length + 1;

const write = (value: number): string => value.toString(36).toUpperCase();
/** Missing or unreadable characters count as 0. */
const read = (text: string): number => parseInt(text, 36) || 0;

export const encodeSkin = (v: SkinValues): string =>
  FIELDS.map(([key]) => write(v[key])).join("") + write(v.zone + ZONES.length * v.glow);

export function decodeSkin(block: string): SkinValues {
  const values = Object.fromEntries(FIELDS.map(([key, size], i) => [key, read(block.charAt(i)) % size]));
  const place = read(block.charAt(FIELDS.length));
  return {
    ...(values as Omit<SkinValues, "zone" | "glow">),
    zone: place % ZONES.length,
    glow: Math.floor(place / ZONES.length) % GLOWS.length,
  };
}
