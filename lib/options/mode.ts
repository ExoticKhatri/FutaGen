import type { Choice } from "@/types/choice";
import type { TraitTitles } from "@/types/traits";
import type { AspectRatioId } from "./aspectRatio";
import type { FramingId } from "./framing";

/**
 * What kind of picture is made. A mode decides which selections count; what it changes in the prompt is in
 * lib/prompt/modes.ts. Everything that needs the list (settings, storage, library) reads it from here.
 */
const DEFINITIONS = [
  { id: "simple", label: "Simple", hint: "One picture, white background" },
  {
    id: "sheet",
    label: "Character sheet",
    hint: "Front, back, left and right, white background",
    fixed: { framingId: "full_body", ratioId: "3:2", pose: "Four views" },
    note: "Character sheet mode sets the framing, ratio and pose itself. Yours come back in the other modes.",
  },
  { id: "post", label: "Post", hint: "One picture in a scene the AI invents" },
] as const;

export type ModeId = (typeof DEFINITIONS)[number]["id"];

export interface Mode {
  id: ModeId;
  label: string;
  /** One line for the settings. */
  hint: string;
  /** Selections this mode makes itself; the user's own are kept, but not used. */
  fixed?: {
    framingId: FramingId;
    ratioId: AspectRatioId;
    /** Shown in place of the pose, which is left out of the prompt. */
    pose: string;
  };
  /** Says in the controls what is fixed. */
  note?: string;
}

export const MODES: readonly Mode[] = DEFINITIONS;

export const DEFAULT_MODE_ID: ModeId = "simple";

/** Narrows a string that came from outside (storage, a request) to a known mode. */
export function isModeId(value: unknown): value is ModeId {
  return MODES.some((mode) => mode.id === value);
}

export function modeById(id: ModeId): Mode {
  return MODES.find((mode) => mode.id === id) ?? MODES[0];
}

/** A mode as the library records it. */
export function modeRef(id: ModeId): Choice<ModeId> {
  return { id, label: modeById(id).label };
}

/** The traits that count in a mode: without the pose where the mode sets its own. */
export function traitsInMode(id: ModeId, titles: TraitTitles): TraitTitles {
  return modeById(id).fixed ? { ...titles, pose: undefined } : titles;
}
