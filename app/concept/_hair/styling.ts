/**
 * Hair concept · styling layer: how the hair is worn, the fringe, details.
 * Every option says how much length it needs (a LENGTHS index).
 */
import { LEN } from "./shape";

export interface Option<K extends string> {
  key: K;
  label: string;
  minLength: number;
  prompt: string;
}

// ── Style ─────────────────────────────────────────────────────────────────
export type StyleKey =
  | "loose"
  | "halfUp"
  | "lowTail"
  | "highTail"
  | "sideTail"
  | "twinTails"
  | "braid"
  | "twinBraids"
  | "bun"
  | "spaceBuns"
  | "updo"
  | "drills"
  | "locs"
  | "mohawk";

export interface StyleOption extends Option<StyleKey> {
  /** The ends are wound up, so length sets the size of the bun rather than where the ends fall. */
  wound: boolean;
}

const style = (key: StyleKey, label: string, minLength: number, prompt: string, wound = false): StyleOption => ({
  key,
  label,
  minLength,
  prompt,
  wound,
});

export const STYLES: readonly StyleOption[] = [
  style("loose", "Loose", LEN.buzzed, "worn loose"),
  style("halfUp", "Half-up", LEN.chin, "worn half-up, the top section tied back"),
  style("lowTail", "Low tail", LEN.chin, "gathered into a low ponytail at the nape"),
  style("highTail", "High ponytail", LEN.chin, "pulled into a high ponytail at the crown"),
  style("sideTail", "Side tail", LEN.shoulder, "gathered into a side ponytail over one shoulder"),
  style("twinTails", "Twin tails", LEN.chin, "tied into twin tails, one high on each side of the head"),
  style("braid", "Braid", LEN.shoulder, "woven into a single thick braid down her back"),
  style("twinBraids", "Twin braids", LEN.shoulder, "in two braids, one over each shoulder"),
  style("bun", "Bun", LEN.chin, "wound into a bun on top of her head", true),
  style("spaceBuns", "Space buns", LEN.chin, "wound into two buns high on her head", true),
  style("updo", "Updo", LEN.shoulder, "pinned up in an elegant chignon at the nape", true),
  style("drills", "Drills", LEN.shoulder, "with two long ringlet drills hanging beside her face"),
  style("locs", "Locs", LEN.ear, "worn in locs, thick rope-like twists"),
  style("mohawk", "Mohawk", LEN.cropped, "in a mohawk, a tall central crest with the sides shaved"),
];

// ── Fringe & part ─────────────────────────────────────────────────────────
export type FringeKey = "sweptBack" | "centerPart" | "sidePart" | "curtain" | "blunt" | "sideSwept" | "wispy" | "micro";

export const FRINGES: readonly Option<FringeKey>[] = [
  { key: "sweptBack", label: "Swept back", minLength: LEN.cropped, prompt: "swept straight back off the forehead" },
  { key: "centerPart", label: "Center part", minLength: LEN.ear, prompt: "parted in the center" },
  { key: "sidePart", label: "Side part", minLength: LEN.ear, prompt: "with a deep side part" },
  { key: "curtain", label: "Curtain", minLength: LEN.ear, prompt: "with curtain bangs parted in the middle, framing the face" },
  { key: "blunt", label: "Blunt bangs", minLength: LEN.cropped, prompt: "with blunt, straight-cut bangs at the eyebrows" },
  { key: "sideSwept", label: "Side-swept", minLength: LEN.cropped, prompt: "with side-swept bangs angled across the forehead" },
  { key: "wispy", label: "Wispy", minLength: LEN.cropped, prompt: "with wispy, see-through bangs" },
  { key: "micro", label: "Micro bangs", minLength: LEN.cropped, prompt: "with very short micro bangs high on the forehead" },
];

// ── Details (any number at once) ──────────────────────────────────────────
export type DetailKey = "ahoge" | "sidelocks" | "overEye" | "shavedSide";

export const DETAILS: readonly Option<DetailKey>[] = [
  { key: "ahoge", label: "Ahoge", minLength: LEN.cropped, prompt: "a single ahoge strand springing up from the crown" },
  { key: "sidelocks", label: "Sidelocks", minLength: LEN.chin, prompt: "long face-framing sidelocks cut bluntly at the chin" },
  { key: "overEye", label: "Over one eye", minLength: LEN.chin, prompt: "a lock falling over one eye" },
  { key: "shavedSide", label: "Shaved side", minLength: LEN.cropped, prompt: "one side shaved short" },
];

/** Looks an option up by key; falls back to the first so a bad key can never crash the page. */
export function byKey<K extends string, T extends { key: K }>(list: readonly T[], key: K): T {
  return list.find((item) => item.key === key) ?? list[0];
}
