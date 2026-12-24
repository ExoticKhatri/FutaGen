/**
 * Hair concept · shape layer: length, curl, volume × order, sheen.
 * Concept only: nothing here is wired to the seed or the generator.
 */
import { AXIS_MAX, type Named } from "@/lib/body/model";

// ── Length ────────────────────────────────────────────────────────────────
export interface LengthStop {
  label: string;
  /** Where the longest ends fall as worn, as a % of her height below the crown. */
  pct: number;
  /** Adjective that goes in front of "hair". */
  prompt: string;
}

/**
 * Body landmarks, not centimetres: the same stop lands on the same landmark
 * whether she is 4 ft or 9 ft tall. Percentages follow an 8-head figure
 * (chin at 1/8 of height, waist at 3/8, crotch at 1/2, knee at about 3/4).
 */
export const LENGTHS: readonly LengthStop[] = [
  { label: "Bald", pct: 0, prompt: "no" },
  { label: "Buzzed", pct: 0.5, prompt: "buzz-cut" },
  { label: "Cropped", pct: 3, prompt: "very short, pixie-cropped" },
  { label: "Ear", pct: 7, prompt: "ear-length" },
  { label: "Chin", pct: 13, prompt: "chin-length" },
  { label: "Shoulder", pct: 18, prompt: "shoulder-length" },
  { label: "Collarbone", pct: 21, prompt: "collarbone-length" },
  { label: "Armpit", pct: 26, prompt: "armpit-length" },
  { label: "Mid-back", pct: 32, prompt: "mid-back-length" },
  { label: "Waist", pct: 38, prompt: "waist-length" },
  { label: "Hip", pct: 46, prompt: "hip-length" },
  { label: "Tailbone", pct: 52, prompt: "tailbone-length" },
  { label: "Thigh", pct: 62, prompt: "thigh-length" },
  { label: "Knee", pct: 72, prompt: "knee-length" },
  { label: "Ankle", pct: 94, prompt: "ankle-length" },
  { label: "Floor", pct: 100, prompt: "floor-length" },
  { label: "Trailing", pct: 125, prompt: "impossibly long, ground-trailing" },
];

/** Length stops the gates refer to by name. */
export const LEN = { bald: 0, buzzed: 1, cropped: 2, ear: 3, chin: 4, shoulder: 5 } as const;

export const LENGTH_SCALE =
  "0% bald · 13% chin · 18% shoulder · 38% waist · 52% tailbone · 72% knee · 100% floor · over 100% trails on the ground";

// ── Curl ──────────────────────────────────────────────────────────────────
export interface CurlStop {
  /** Hair-typing code stylists use (Andre Walker scale). */
  code: string;
  /** Phrase that follows "… hair". */
  prompt: string;
  /** Size of one wave or loop, compared with everyday objects. */
  size: string;
}

export const CURLS: readonly CurlStop[] = [
  { code: "1A", prompt: "in pin-straight, fine strands", size: "no bend at all" },
  { code: "1B", prompt: "in straight strands with a little body", size: "no bend, some body" },
  { code: "1C", prompt: "in straight strands with a slight bend", size: "a slight bend near the ends" },
  { code: "2A", prompt: "in loose, barely-there S-waves", size: "a soft, shallow S-wave" },
  { code: "2B", prompt: "in defined S-waves from mid-length down", size: "a defined S-wave" },
  { code: "2C", prompt: "in deep S-waves from the roots", size: "a deep S-wave, almost a curl" },
  { code: "3A", prompt: "in big, loose spiral curls", size: "loops as wide as sidewalk chalk (≈2.5 cm)" },
  { code: "3B", prompt: "in springy ringlet curls", size: "loops as wide as a marker (≈1.8 cm)" },
  { code: "3C", prompt: "in tight corkscrew curls", size: "loops as wide as a pencil (≈0.8 cm)" },
  { code: "4A", prompt: "in dense S-shaped coils", size: "coils as wide as a crochet hook (≈0.5 cm)" },
  { code: "4B", prompt: "in tight zig-zag coils with sharp bends", size: "Z-shaped bends, no open loop" },
  { code: "4C", prompt: "in very tight, densely packed zig-zag coils", size: "tight Z-bends packed together, strong shrinkage" },
];

const CURL_FAMILIES = ["straight", "wavy", "curly", "coily"] as const;

export const curlFamily = (step: number): string => CURL_FAMILIES[Number(CURLS[step].code[0]) - 1];

export const CURL_SCALE = "1 straight · 2 wavy · 3 curly · 4 coily; A loosest → C tightest within each";

// ── Volume × order (one 2D pad, same 36 steps as the body pads) ───────────
/** Rows run wild (top) → neat (bottom); columns flat → huge. */
export const BODY_GRID: readonly (readonly Named[])[] = [
  [
    { label: "Bedhead", prompt: "flat to the head but mussed, with flyaways" },
    { label: "Tousled", prompt: "tousled and windblown, with natural body" },
    { label: "Wild mane", prompt: "huge and untamed, a wild mane" },
  ],
  [
    { label: "Soft", prompt: "soft and close to the head, casually loose" },
    { label: "Natural", prompt: "naturally full and loosely arranged" },
    { label: "Full", prompt: "full and bouncy, casually loose" },
  ],
  [
    { label: "Sleek", prompt: "sleek and smooth against the head, every strand in place" },
    { label: "Polished", prompt: "smooth and polished, with natural body" },
    { label: "Sculpted", prompt: "big and sculpted, the volume perfectly shaped" },
  ],
];

/** Where most rerolls would land: natural body, casually loose. */
export const PAD_TYPICAL = { x: 16, y: 13 } as const;

/** 0–AXIS_MAX pad step → 0–100. */
export const padPercent = (step: number): number => Math.round((step / AXIS_MAX) * 100);

/** Width of the hair's outline in head-widths: 1.0 lies flat, ≈1.7 natural, 3.0 enormous. */
export const outlineWidth = (volume: number): number => 1 + 2 * Math.pow(volume / AXIS_MAX, 1.6);

export const VOLUME_SCALE = "0 lies flat, 1.0× her head's width · 50 natural fullness, about 1.7× · 100 enormous, 3×";
export const ORDER_SCALE = "0 every strand in place · 50 casually loose · 100 wild and untamed, flyaways everywhere";

// ── Sheen ─────────────────────────────────────────────────────────────────
export const SHEENS: readonly Named[] = [
  { label: "Matte", prompt: "with a matte finish and no shine" },
  { label: "Satin", prompt: "with a soft satin sheen" },
  { label: "Natural", prompt: "with a natural, healthy shine" },
  { label: "Glossy", prompt: "glossy, with a bright band of shine" },
  { label: "Mirror", prompt: "mirror-glossy, with wet-look reflections" },
];

export const SHEEN_SCALE = "1 matte · 3 natural shine · 5 mirror gloss";
