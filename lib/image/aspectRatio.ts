/**
 * Aspect ratio presets, kept separate from each provider's client so a ratio
 * can be added/removed in one place. Picked to the three ratios both OpenAI
 * and Gemini can hit exactly — see models.md for the full per-provider param
 * tables and why these are the only ones that line up precisely.
 */
export interface AspectRatioPreset {
  id: string;
  label: string;
  /** OpenAI `size` param (fixed pixel-dimension string, or `"auto"`) for this ratio */
  openaiSize: string;
  /** Gemini `aspect_ratio` named-ratio token — omitted for "auto" (Gemini picks its own default) */
  geminiRatio?: string;
}

export const ASPECT_RATIOS: AspectRatioPreset[] = [
  { id: "auto", label: "Auto", openaiSize: "auto" },
  { id: "1:1", label: "Square", openaiSize: "1024x1024", geminiRatio: "1:1" },
  { id: "2:3", label: "Portrait", openaiSize: "1024x1536", geminiRatio: "2:3" },
  { id: "3:2", label: "Landscape", openaiSize: "1536x1024", geminiRatio: "3:2" },
];

export const DEFAULT_ASPECT_RATIO_ID = "auto";

export function getAspectRatio(id: string): AspectRatioPreset {
  return ASPECT_RATIOS.find((r) => r.id === id) ?? ASPECT_RATIOS[0];
}
