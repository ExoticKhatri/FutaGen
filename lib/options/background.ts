import type { Choice } from "@/types/choice";
import { modeById, type ModeId } from "./mode";

/**
 * What is behind her in the modes that leave it to the user (`picksBackground` in mode.ts). What each one
 * says in the prompt is in lib/prompt/modes.ts.
 */
export const BACKGROUNDS = [
  { id: "white", label: "White" },
  { id: "apartment", label: "Apartment" },
] as const;

export type BackgroundId = (typeof BACKGROUNDS)[number]["id"];

export const DEFAULT_BACKGROUND_ID: BackgroundId = "white";

/** Narrows a string that came from outside (storage, a request) to a known background. */
export function isBackgroundId(value: unknown): value is BackgroundId {
  return BACKGROUNDS.some((background) => background.id === value);
}

/** The picked background as the library records it; undefined in a mode that decides its own. */
export function backgroundRef(mode: ModeId, id: BackgroundId): Choice<BackgroundId> | undefined {
  if (!modeById(mode).picksBackground) return undefined;
  const { label } = BACKGROUNDS.find((background) => background.id === id) ?? BACKGROUNDS[0];
  return { id, label };
}
