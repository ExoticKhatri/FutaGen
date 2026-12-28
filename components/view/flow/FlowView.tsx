import { useState, type ReactNode } from "react";
import CopyButton from "@/components/ui/inputs/CopyButton";
import Note from "@/components/ui/display/Note";
import PromptText from "@/components/ui/display/PromptText";
import Rows from "@/components/ui/display/Rows";
import { useToggleSet } from "@/hooks/shared/useToggleSet";
import { IDLE_RUNS, PHASES, type PhaseId } from "@/lib/flow/phases";
import { newlyFinished, phaseStatus } from "@/lib/flow/status";
import type { FlowData } from "@/types/flow";
import ImageGrid from "./ImageGrid";
import PhaseCard from "./PhaseCard";

interface FlowViewProps extends FlowData {
  onOpenImage: (index: number) => void;
}

/** The whole generation as a list of phases, each showing its own output and — where allowed — an on/off switch. */
export default function FlowView({
  selectionGroups,
  semiPrompt,
  generatedPrompt,
  running,
  runs,
  blocked,
  onToggleBlock,
  images,
  unusedPrompt,
  saveOutcome,
  shortfall,
  outdated,
  onOpenImage,
}: FlowViewProps) {
  // Cards start folded, except those that already have an image or a failure to show.
  const [opened, toggleOpen, openAll] = useToggleSet<PhaseId>(() => newlyFinished(IDLE_RUNS, runs));
  // Opening them as a run gets there, during render so there is no folded frame first.
  const [seenRuns, setSeenRuns] = useState(runs);
  if (runs !== seenRuns) {
    setSeenRuns(runs);
    openAll(newlyFinished(seenRuns, runs));
  }

  const blockedNote = (id: PhaseId) => <Note>{PHASES.find((phase) => phase.id === id)?.blockedNote}</Note>;

  const enhanceBody = () => {
    const { status, error } = runs.enhance;
    if (status === "running") return <Note>Writing prompt…</Note>;
    if (status === "error") {
      return (
        <div className="space-y-1.5">
          <Note danger>{error}</Note>
          {!blocked.has("image") && <Note>The semi prompt is used for the image instead.</Note>}
        </div>
      );
    }
    return generatedPrompt ? <PromptText text={generatedPrompt} /> : <Note>Not run yet.</Note>;
  };

  // Earlier images stay under the note, so a failed or switched-off run never hides them.
  const imageBody = () => {
    const { status, error } = runs.image;
    const note = blocked.has("image") ? (
      blockedNote("image")
    ) : status === "running" ? (
      <Note>Generating image…</Note>
    ) : status === "error" ? (
      <Note danger>{error}</Note>
    ) : images.length === 0 ? (
      <Note>Not run yet.</Note>
    ) : null;
    return (
      <div className="space-y-2">
        {note}
        {images.length > 0 && (
          <ImageGrid
            images={images}
            saveOutcome={saveOutcome}
            shortfall={shortfall}
            earlier={status !== "done"}
            onOpen={onOpenImage}
          />
        )}
      </div>
    );
  };

  const bodies: Record<PhaseId, () => ReactNode> = {
    traits: () => (
      <div className="space-y-2.5 divide-y divide-border/60 [&>*:not(:first-child)]:pt-2.5">
        {selectionGroups.map((items, index) => (
          <Rows key={index} items={items} />
        ))}
      </div>
    ),
    semi: () => <PromptText text={semiPrompt} />,
    enhance: () => (blocked.has("enhance") ? blockedNote("enhance") : enhanceBody()),
    image: imageBody,
  };

  const actions: Partial<Record<PhaseId, ReactNode>> = {
    semi: <CopyButton text={semiPrompt} label="Copy semi prompt" />,
    enhance: <CopyButton text={generatedPrompt ?? ""} label="Copy enhanced prompt" />,
    // A run that made no image keeps the exact prompt it stopped on.
    image: unusedPrompt && <CopyButton text={unusedPrompt.text} label={`Copy ${unusedPrompt.kind} prompt of this run`} />,
  };

  // Which cards show something made from a selection that has since changed.
  const stale: Partial<Record<PhaseId, boolean>> = {
    enhance: outdated.enhance && (generatedPrompt !== null || runs.enhance.status === "error"),
    image: outdated.image && (images.length > 0 || runs.image.status === "error"),
  };

  return (
    <div className="max-w-2xl space-y-2.5">
      {PHASES.map((phase, index) => (
        <PhaseCard
          key={phase.id}
          index={index + 1}
          label={phase.label}
          status={phaseStatus(phase.id, runs, blocked)}
          outdated={stale[phase.id]}
          open={opened.has(phase.id)}
          onToggleOpen={() => toggleOpen(phase.id)}
          onToggleEnabled={phase.blockable ? () => onToggleBlock(phase.id) : undefined}
          switchDisabled={running}
          action={actions[phase.id]}
        >
          {bodies[phase.id]()}
        </PhaseCard>
      ))}
    </div>
  );
}
