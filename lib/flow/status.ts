import type { AspectRatioId } from "@/lib/options/aspectRatio";
import type { SaveOutcome } from "@/types/library";
import type { Shortfall } from "@/types/output";
import { isRunnable, type PhaseId, type PhaseRuns, type RunStatus, type RunnablePhaseId } from "./phases";
import type { RunState } from "./run";

/** What a phase card's status icon shows: a run status, or "blocked" when the phase is switched off. */
export type CardStatus = RunStatus | "blocked";

export function phaseStatus(id: PhaseId, runs: PhaseRuns, blocked: ReadonlySet<PhaseId>): CardStatus {
  if (blocked.has(id)) return "blocked";
  // The other phases are live derived state, so they are always done.
  return isRunnable(id) ? runs[id].status : "done";
}

/** Phases that have just got something to show: an image that arrived, or a failure. */
export function newlyFinished(previous: PhaseRuns, next: PhaseRuns): RunnablePhaseId[] {
  return (Object.keys(next) as RunnablePhaseId[]).filter((id) => {
    const { status } = next[id];
    if (status === previous[id].status) return false;
    return status === "error" || (id === "image" && status === "done");
  });
}

/** Which results no longer match the selection. The ratio only shapes the image; the prompt never mentions it. */
export function outdatedPhases(
  source: RunState["source"],
  semiPrompt: string,
  ratioId: AspectRatioId
): Record<RunnablePhaseId, boolean> {
  if (!source) return { enhance: false, image: false };
  const enhance = source.semiPrompt !== semiPrompt;
  return { enhance, image: enhance || source.ratioId !== ratioId };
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
