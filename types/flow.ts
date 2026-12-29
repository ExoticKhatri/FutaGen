import type { PhaseId, RunnablePhaseId } from "@/lib/flow/phases";
import type { RunState } from "@/lib/flow/run";
import type { SelectionGroups } from "@/lib/flow/summary";
import type { ModeId } from "@/lib/options/mode";

/** Everything the Flow tab shows about the current selection and the latest run. */
export interface FlowData extends Omit<RunState, "source"> {
  mode: ModeId;
  selectionGroups: SelectionGroups;
  semiPrompt: string;
  blocked: ReadonlySet<PhaseId>;
  onToggleBlock: (id: PhaseId) => void;
  /** The phases whose result was made from a selection that has since changed. */
  outdated: Record<RunnablePhaseId, boolean>;
}
