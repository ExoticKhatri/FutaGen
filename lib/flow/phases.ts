/**
 * The generation flow as an ordered list of phases. A phase marked `blockable` can be switched off by the
 * user — the flow then carries on without it. A phase with a `mode` belongs to that mode only. The Flow view
 * and the plan storage pick up new entries from this list.
 */

import type { ModeId } from "@/lib/options/mode";

export type PhaseId = "traits" | "semi" | "profile" | "enhance" | "image" | "upload" | "feed";

interface PhaseDef {
  id: PhaseId;
  label: string;
  /** False for phases that are live derived state (always on). */
  blockable: boolean;
  /** Shown instead of the output while the phase is blocked. */
  blockedNote: string;
  /** The only mode that has this phase; without it every mode does. */
  mode?: ModeId;
}

export const PHASES: readonly PhaseDef[] = [
  { id: "traits", label: "Trait selection", blockable: false, blockedNote: "" },
  { id: "semi", label: "Semi prompt", blockable: false, blockedNote: "" },
  {
    id: "profile",
    label: "Profile",
    blockable: true,
    blockedNote: "Skipped — the pictures are made without her story.",
    mode: "profile",
  },
  {
    id: "enhance",
    label: "Enhanced prompt",
    blockable: true,
    blockedNote: "Skipped — the semi prompt goes straight to image generation.",
  },
  {
    id: "image",
    label: "Image generation",
    blockable: true,
    blockedNote: "Skipped — the flow stops at the prompt; nothing is generated or saved.",
  },
  {
    id: "upload",
    label: "Upload to library",
    blockable: true,
    blockedNote: "Skipped — new images are only shown here, not saved to the library.",
  },
  {
    id: "feed",
    label: "Split and upload",
    blockable: true,
    blockedNote: "Skipped — the image stays whole in the library, and she is not added to the feed.",
    mode: "profile",
  },
];

/** Progress of a phase that actually runs when Generate is pressed. */
export type RunStatus = "idle" | "running" | "done" | "error";

export interface PhaseRun {
  status: RunStatus;
  error: string | null;
}

const IDLE_RUN: PhaseRun = { status: "idle", error: null };

export type RunnablePhaseId = "profile" | "enhance" | "image" | "upload" | "feed";

export type PhaseRuns = Record<RunnablePhaseId, PhaseRun>;

export const IDLE_RUNS: PhaseRuns = { profile: IDLE_RUN, enhance: IDLE_RUN, image: IDLE_RUN, upload: IDLE_RUN, feed: IDLE_RUN };

/** Whether a phase does work when Generate is pressed, rather than being live derived state. */
export const isRunnable = (id: PhaseId): id is RunnablePhaseId => id in IDLE_RUNS;

const BLOCKABLE_IDS = new Set<PhaseId>(PHASES.filter((p) => p.blockable).map((p) => p.id));

export const isBlockable = (value: unknown): value is PhaseId => BLOCKABLE_IDS.has(value as PhaseId);

/** The phases a mode goes through, in order. */
export const phasesIn = (mode: ModeId): readonly PhaseDef[] => PHASES.filter((phase) => !phase.mode || phase.mode === mode);

/** These only pass on what the image phase made, so they have nothing to do by themselves. */
const FOLLOW_UPS: ReadonlySet<PhaseId> = new Set<PhaseId>(["upload", "feed"]);

/** Generate does nothing when every phase of the mode that makes something is blocked. */
export const hasRunnablePhase = (mode: ModeId, blocked: ReadonlySet<PhaseId>): boolean =>
  phasesIn(mode).some(({ id }) => isRunnable(id) && !FOLLOW_UPS.has(id) && !blocked.has(id));
