import type { Choice } from "@/types/choice";

/**
 * Framing: how much of the character is in the picture. It is only about what is cropped out, and is
 * separate from the aspect ratio (the canvas shape, aspectRatio.ts). Every other place that
 * needs the options — selector, prompt rules, library validation — reads them from here.
 */
export const FRAMINGS = [
  { id: "full_body", label: "Full Body", short: "Full" },
  { id: "knees_up", label: "Head to Knees", short: "Knees" },
  { id: "waist_up", label: "Head to Waist", short: "Waist" },
  { id: "close_up", label: "Extreme Closeup", short: "Close" },
] as const;

export type FramingId = (typeof FRAMINGS)[number]["id"];

export const DEFAULT_FRAMING_ID: FramingId = FRAMINGS[0].id;

export function isFramingId(value: unknown): value is FramingId {
  return FRAMINGS.some((f) => f.id === value);
}

/** A framing as the prompt and the library record it. */
export function framingRef(id: FramingId): Choice<FramingId> {
  const { label } = FRAMINGS.find((f) => f.id === id) ?? FRAMINGS[0];
  return { id, label };
}
