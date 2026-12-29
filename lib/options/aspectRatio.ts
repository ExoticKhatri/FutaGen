import type { Choice } from "@/types/choice";

/**
 * Aspect ratio presets, kept separate from each provider's client so a ratio
 * can be added/removed in one place. Picked to the three ratios both OpenAI
 * and Gemini can hit exactly — see docs/models.md for the full per-provider param
 * tables and why these are the only ones that line up precisely.
 *
 * "auto" sends no size: OpenAI is given `"auto"` and Gemini is left to pick its own default.
 */
const PRESETS = [
  { id: "auto", label: "Auto", openaiSize: "auto" },
  { id: "1:1", label: "Square", openaiSize: "1024x1024", geminiRatio: "1:1" },
  { id: "2:3", label: "Portrait", openaiSize: "1024x1536", geminiRatio: "2:3" },
  { id: "3:2", label: "Landscape", openaiSize: "1536x1024", openaiLargeSize: "2304x1536", geminiRatio: "3:2" },
] as const;

export type AspectRatioId = (typeof PRESETS)[number]["id"];

interface AspectRatioPreset {
  id: AspectRatioId;
  label: string;
  /** OpenAI `size` param (fixed pixel-dimension string, or `"auto"`) for this ratio */
  openaiSize: string;
  /** The same ratio with more pixels, for a mode that needs them (`largeImage` in mode.ts). */
  openaiLargeSize?: string;
  /** Gemini `aspect_ratio` named-ratio token — omitted for "auto" */
  geminiRatio?: string;
}

export const ASPECT_RATIOS: readonly AspectRatioPreset[] = PRESETS;

export const DEFAULT_ASPECT_RATIO_ID: AspectRatioId = "auto";

/** For ids that arrive from outside (a server action's arguments): narrows a string to a known ratio. */
export function isAspectRatioId(value: unknown): value is AspectRatioId {
  return ASPECT_RATIOS.some((r) => r.id === value);
}

export function aspectRatioById(id: AspectRatioId): AspectRatioPreset {
  return ASPECT_RATIOS.find((r) => r.id === id) ?? ASPECT_RATIOS[0];
}

/** A ratio as the library records it. */
export function aspectRatioRef(id: AspectRatioId): Choice<AspectRatioId> {
  return { id, label: aspectRatioById(id).label };
}
