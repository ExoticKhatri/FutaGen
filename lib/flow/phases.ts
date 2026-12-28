/**
 * The generation flow as an ordered list of phases. A phase marked `blockable` can be switched off by the
 * user — the flow then carries on without it. Later steps (image enhancement, character sheet, profile)
 * are added here as new entries; the Flow view and the plan storage pick them up from this list.
 */

export type PhaseId = "traits" | "semi" | "enhance" | "image";

interface PhaseDef {
  id: PhaseId;
  label: string;
  /** False for phases that are live derived state (always on). */
  blockable: boolean;
  /** Shown instead of the output while the phase is blocked. */
  blockedNote: string;
}

export const PHASES: readonly PhaseDef[] = [
  { id: "traits", label: "Trait selection", blockable: false, blockedNote: "" },
  { id: "semi", label: "Semi prompt", blockable: false, blockedNote: "" },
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
];

/** Progress of a phase that actually runs when Generate is pressed. */
export type RunStatus = "idle" | "running" | "done" | "error";

export interface PhaseRun {
  status: RunStatus;
  error: string | null;
}

const IDLE_RUN: PhaseRun = { status: "idle", error: null };

export type RunnablePhaseId = "enhance" | "image";

export type PhaseRuns = Record<RunnablePhaseId, PhaseRun>;

export const IDLE_RUNS: PhaseRuns = { enhance: IDLE_RUN, image: IDLE_RUN };

/** Whether a phase does work when Generate is pressed, rather than being live derived state. */
export const isRunnable = (id: PhaseId): id is RunnablePhaseId => id in IDLE_RUNS;

const BLOCKABLE_IDS = new Set<PhaseId>(PHASES.filter((p) => p.blockable).map((p) => p.id));

export const isBlockable = (value: unknown): value is PhaseId => BLOCKABLE_IDS.has(value as PhaseId);

/** Generate does nothing when every runnable phase is blocked. */
export const hasRunnablePhase = (blocked: ReadonlySet<PhaseId>): boolean => !(blocked.has("enhance") && blocked.has("image"));
