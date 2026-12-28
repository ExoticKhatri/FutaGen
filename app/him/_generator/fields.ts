import { ENABLED_ART_STYLES } from "@/lib/options/artStyles";
import { ASPECT_RATIOS } from "@/lib/options/aspectRatio";
import { FRAMINGS } from "@/lib/options/framing";
import { isObject } from "@/utils/guards";
import { CHOKERS, EARRINGS, FUSIONS, GARMENTS, GARTERS, LINGERIE, STOCKINGS, TRIMS } from "./outfitOptions";
import { EARS, EXPRESSIONS, HAIR_COLOURS, HAIR_STYLES, POSES, SKINS } from "./personOptions";

export interface Option {
  id: string;
  label: string;
  /** How the prompt says it. */
  prompt: string;
  /** One line under the name in a menu. */
  hint?: string;
  /** Set on colours: drawn as a swatch, and given to the prompt as the exact colour. */
  swatch?: string;
}

const COLOURS: readonly Option[] = [
  { id: "black", label: "Black", prompt: "black", swatch: "#141416" },
  { id: "ivory", label: "Ivory", prompt: "ivory", swatch: "#efe8da" },
  { id: "blush", label: "Blush", prompt: "blush pink", swatch: "#e5a9b4" },
  { id: "crimson", label: "Crimson", prompt: "crimson", swatch: "#a3172c" },
  { id: "plum", label: "Plum", prompt: "plum", swatch: "#5b2750" },
  { id: "sky", label: "Sky", prompt: "sky blue", swatch: "#86b7dd" },
  { id: "navy", label: "Navy", prompt: "navy", swatch: "#1d2a4d" },
  { id: "emerald", label: "Emerald", prompt: "emerald", swatch: "#0f6a4f" },
  { id: "gold", label: "Gold", prompt: "antique gold", swatch: "#b98d3e" },
];

/** Close enough to the app's Suzume style that he and the demon lady still belong together. */
const SOFT_SUZUME: Option = {
  id: "soft_suzume",
  label: "Soft Suzume",
  hint: "The Suzume look, sweeter and softer",
  prompt:
    "Soft Japanese anime film style inspired by Makoto Shinkai's Suzume, with the prettiness of a modern romance anime key visual. Thin, clean, delicate linework in warm brown instead of black, " +
    "smooth luminous skin shading with rosy tones, detailed sparkling eyes, airy silky hair with soft highlights, gentle pastel-leaning colours and a warm rim light.",
};

/** Every choice on the page. A look stores one option id per field; the order here is the order in the prompt data. */
export const FIELDS = {
  skin: { label: "Skin", options: SKINS },
  ears: { label: "Ears", options: EARS },
  hair: { label: "Hair", options: HAIR_STYLES },
  hairColour: { label: "Hair colour", options: HAIR_COLOURS },
  expression: { label: "Expression", options: EXPRESSIONS },
  pose: { label: "Pose", options: POSES },
  garment: { label: "Everyday garment", options: GARMENTS },
  fusion: { label: "Mix", options: FUSIONS },
  lingerie: { label: "Lingerie", options: LINGERIE },
  trim: { label: "Lingerie fabric", options: TRIMS },
  mainColour: { label: "Main colour", options: COLOURS },
  accentColour: { label: "Accent colour", options: COLOURS },
  garter: { label: "Garter", options: GARTERS },
  stockings: { label: "Stockings", options: STOCKINGS },
  choker: { label: "Choker", options: CHOKERS },
  earrings: { label: "Earrings", options: EARRINGS },
  style: { label: "Art style", options: [SOFT_SUZUME, ...ENABLED_ART_STYLES.map((s): Option => ({ id: s.id, label: s.label, prompt: s.description, hint: s.summary }))] },
  framing: { label: "Framing", options: FRAMINGS.map((f) => ({ id: f.id, label: f.label, prompt: f.label })) },
  ratio: { label: "Ratio", options: ASPECT_RATIOS.map((r) => ({ id: r.id, label: r.label, prompt: r.label })) },
} as const satisfies Record<string, { label: string; options: readonly Option[] }>;

export type FieldId = keyof typeof FIELDS;
export type Look = Record<FieldId, string>;

export const PERSON_FIELDS: readonly FieldId[] = ["ears", "hair", "expression", "pose"];
export const OUTFIT_FIELDS: readonly FieldId[] = ["garment", "fusion", "lingerie", "trim", "garter", "stockings", "choker", "earrings"];
const OUTFIT_COLOURS: readonly FieldId[] = ["mainColour", "accentColour"];
/** What the reroll button may change: the outfit only. Who he is stays as picked. */
export const REROLLED_FIELDS: readonly FieldId[] = [...OUTFIT_FIELDS, ...OUTFIT_COLOURS];

const FIELD_IDS = Object.keys(FIELDS) as FieldId[];

export const DEFAULT_LOOK: Look = {
  ...(Object.fromEntries(FIELD_IDS.map((id) => [id, FIELDS[id].options[0].id])) as Look),
  garment: "cardigan",
  mainColour: "blush",
  accentColour: "ivory",
  ratio: "2:3",
};

/** The picked option, with the type its own list has. */
export function picked<F extends FieldId>(look: Look, field: F): (typeof FIELDS)[F]["options"][number] {
  const options: readonly (typeof FIELDS)[F]["options"][number][] = FIELDS[field].options;
  return options.find((o) => o.id === look[field]) ?? options[0];
}

/** For a look that comes from outside: every field is there and names a known option. */
export function isLook(value: unknown): value is Look {
  return isObject(value) && FIELD_IDS.every((id) => FIELDS[id].options.some((o) => o.id === value[id]));
}

/** A new outfit; locked fields stay, and the two colours always differ unless both are locked. */
export function rerollOutfit(look: Look, locked: ReadonlySet<FieldId>, random: () => number = Math.random): Look {
  const pick = (field: FieldId, not?: string) => {
    const options = FIELDS[field].options.filter((o) => o.id !== not);
    return options[Math.floor(random() * options.length)].id;
  };
  const next = REROLLED_FIELDS.reduce<Look>((l, field) => (locked.has(field) ? l : { ...l, [field]: pick(field) }), look);
  if (next.mainColour !== next.accentColour) return next;
  const free = OUTFIT_COLOURS.find((field) => !locked.has(field));
  return free ? { ...next, [free]: pick(free, next[free]) } : next;
}
