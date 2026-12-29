import type { SaveOutcome } from "@/types/library";
import type { Shortfall } from "@/types/output";
import { isRunnable, type PhaseId, type PhaseRuns, type RunStatus, type RunnablePhaseId } from "./phases";
import type { RunSource } from "./run";

/** What a phase card's status icon shows: a run status, or "blocked" when the phase is switched off. */
export type CardStatus = RunStatus | "blocked";

export function phaseStatus(id: PhaseId, runs: PhaseRuns, blocked: ReadonlySet<PhaseId>): CardStatus {
  if (blocked.has(id)) return "blocked";
  // The other phases are live derived state, so they are always done.
  return isRunnable(id) ? runs[id].status : "done";
}

/** Success here needs no more than the status icon, so the card stays folded. */
const QUIET: ReadonlySet<RunnablePhaseId> = new Set<RunnablePhaseId>(["enhance", "upload"]);

/** Phases that have just got something to show: a profile or an image that arrived, or a failure. */
export function newlyFinished(previous: PhaseRuns, next: PhaseRuns): RunnablePhaseId[] {
  return (Object.keys(next) as RunnablePhaseId[]).filter((id) => {
    const { status } = next[id];
    if (status === previous[id].status) return false;
    return status === "error" || (!QUIET.has(id) && status === "done");
  });
}

/**
 * Which results no longer match the selection. The profile is only about the character, and the ratio only
 * shapes the image; the prompt never mentions it.
 */
export function outdatedPhases(source: RunSource | null, now: RunSource): Record<RunnablePhaseId, boolean> {
  if (!source) return { profile: false, enhance: false, image: false, upload: false, feed: false };
  const enhance = source.semiPrompt !== now.semiPrompt;
  const image = enhance || source.ratioId !== now.ratioId;
  return { profile: source.seed !== now.seed, enhance, image, upload: image, feed: image };
}

/** Says so when fewer images arrived than were asked for. */
export function shortfallText(shortfall: Shortfall | null, arrived: number): string | null {
  if (!shortfall) return null;
  const text = `${arrived} of ${shortfall.asked} images came back`;
  return shortfall.reason ? `${text}: ${shortfall.reason}` : `${text}.`;
}

export function saveSummary(outcome: SaveOutcome | null, total: number): { text: string; failed: boolean } | null {
  if (!outcome) return null;
  if (outcome.error) return { text: `Library: saved ${outcome.saved}/${total} — ${outcome.error}`, failed: true };
  return { text: `Saved ${outcome.saved} image(s) to the library`, failed: false };
}
