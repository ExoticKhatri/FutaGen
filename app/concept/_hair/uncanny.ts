/**
 * Hair concept · uncanny layer: what the strands are made of, how much of
 * the hair has turned into it, and how it moves. A material never replaces
 * the shape: it is what the shape is made of.
 */
import type { Named } from "@/lib/body/model";

export type MaterialKey =
  | "hair"
  | "snakes"
  | "silk"
  | "flames"
  | "smoke"
  | "ink"
  | "molten"
  | "crystal"
  | "vines"
  | "feathers"
  | "tentacles"
  | "shadow"
  | "starlight"
  | "lightning"
  | "frost"
  | "ribbons"
  | "chrome";

export interface MaterialOption {
  key: MaterialKey;
  label: string;
  /** What the strands become, for "turn into …". */
  noun: string;
  /** One sentence the prompt uses to show it up close. */
  look: string;
  /** Gives off light: sheen then also reads as how brightly it glows. */
  glows: boolean;
}

const material = (key: MaterialKey, label: string, noun: string, look: string, glows = false): MaterialOption => ({
  key,
  label,
  noun,
  look,
  glows,
});

export const MATERIALS: readonly MaterialOption[] = [
  material("hair", "Hair", "hair", ""),
  material("snakes", "Snakes", "living snakes", "Each strand is a slender living serpent with fine scales and a small head at its tip."),
  material("silk", "Silk threads", "silk threads", "The strands are fine, glossy silk threads, like loose embroidery floss, fraying at the ends."),
  material("flames", "Flames", "living flame", "The strands are flickering tongues of fire that glow and cast light on her face.", true),
  material("smoke", "Smoke", "drifting smoke", "The strands are soft wisps of smoke that thin out and dissolve into the air at the ends."),
  material("ink", "Liquid ink", "flowing liquid ink", "The strands are glossy liquid ink that flows and drips from the ends."),
  material("molten", "Molten rock", "molten rock", "The strands are molten rock: a cooling dark crust split by bright, glowing cracks.", true),
  material("crystal", "Crystal", "crystal shards", "The strands are faceted, translucent crystal shards that catch and split the light."),
  material("vines", "Vines", "living vines", "The strands are twisting living vines with small leaves and buds."),
  material("feathers", "Feathers", "feathers", "Soft, layered feathers lie where the strands would be."),
  material("tentacles", "Tentacles", "tentacles", "The strands are smooth, tapering tentacles with small suckers on the underside."),
  material("shadow", "Shadow", "living shadow", "The strands are matte living shadow that swallows light, its edges blurring into the air."),
  material("starlight", "Starlight", "starlight", "Each strand holds a night sky, with tiny stars and nebula haze inside it.", true),
  material("lightning", "Lightning", "lightning", "The strands are crackling electric arcs with a white-hot core.", true),
  material("frost", "Ice", "ice", "The strands are frozen, translucent ice rimed with frost."),
  material("ribbons", "Ribbons", "satin ribbons", "The strands are long, flowing satin ribbons."),
  material("chrome", "Chrome wire", "chrome wire", "The strands are fine, mirror-polished chrome wire."),
];

// ── Transformation: how much of the hair has become the material ──────────
export interface TransformStop {
  label: string;
  /** Share of the hair that is the material, 0–100. */
  pct: number;
  /** Spread through the hair rather than starting from the ends. */
  scattered: boolean;
  prompt: (noun: string) => string;
}

export const TRANSFORMS: readonly TransformStop[] = [
  { label: "Tips", pct: 10, scattered: false, prompt: (n) => `only the tips turn into ${n}` },
  { label: "Locks", pct: 30, scattered: true, prompt: (n) => `scattered locks throughout are ${n}, the rest is ordinary hair` },
  { label: "Lower half", pct: 50, scattered: false, prompt: (n) => `it is ordinary hair at the roots that becomes ${n} from mid-length down` },
  { label: "Mostly", pct: 80, scattered: false, prompt: (n) => `it is mostly ${n}, with ordinary hair only near the scalp` },
  { label: "Entirely", pct: 100, scattered: false, prompt: (n) => `it is made entirely of ${n}, with no ordinary hair at all` },
];

export const TRANSFORM_SCALE =
  "0% ordinary hair · 10% only the tips · 30% scattered locks · 50% from mid-length down · 80% all but the roots · 100% no ordinary hair left";

// ── Motion ────────────────────────────────────────────────────────────────
export const MOTIONS: readonly Named[] = [
  { label: "Still", prompt: "hangs still under gravity" },
  { label: "Breeze", prompt: "stirs in a light breeze" },
  { label: "Windswept", prompt: "is blown strongly to one side by the wind" },
  { label: "Floating", prompt: "floats weightlessly as if underwater, drifting upward" },
  { label: "Alive", prompt: "moves on its own, curling and reaching like a living thing" },
];

export const MOTION_SCALE = "0 hangs still under gravity · 1 light breeze · 2 windswept · 3 weightless, floating · 4 moves on its own";
