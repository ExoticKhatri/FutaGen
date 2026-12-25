import { useState, type ReactNode } from "react";
import { PHASES, type PhaseId, type PhaseRuns, type RunnablePhaseId } from "@/lib/flow/phases";
import type { SelectionGroups } from "@/lib/flow/selection";
import type { SaveOutcome } from "@/types/library";
import { useClipboard } from "../../../utils/useClipboard";
import CopyButton from "../CopyButton";
import type { OutputImage } from "../OutputTab";
import { Rows } from "../parts";
import PhaseCard, { type CardStatus } from "./PhaseCard";

export interface FlowViewProps {
  selectionGroups: SelectionGroups;
  semiPrompt: string;
  generatedPrompt: string | null;
  runs: PhaseRuns;
  blocked: ReadonlySet<PhaseId>;
  onToggleBlock: (id: PhaseId) => void;
  images: OutputImage[];
  saveOutcome: SaveOutcome | null;
  /** The switches lock while a generation is running. */
  isGenerating: boolean;
}

const NOTE = "px-1 font-mono text-[11px] text-muted";

function PromptBody({ text }: { text: string }) {
  const clipboard = useClipboard();
  return (
    <div className="flex items-start gap-2">
      <pre className="min-w-0 flex-1 whitespace-pre-wrap px-1 font-mono text-[11px] leading-relaxed text-foreground/80">{text}</pre>
      <CopyButton text={text} copied={clipboard.copied} onCopy={clipboard.copy} />
    </div>
  );
}

function ImagesBody({ images, saveOutcome }: { images: OutputImage[]; saveOutcome: SaveOutcome | null }) {
  const saveLine = saveOutcome
    ? saveOutcome.error
      ? `Library: saved ${saveOutcome.saved}/${images.length} — ${saveOutcome.error}`
      : `Saved ${saveOutcome.saved} image(s) to the library`
    : null;
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2 px-1">
        {images.map((image, index) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={index}
            src={`data:${image.mimeType};base64,${image.imageBase64}`}
            alt={`Generated image ${index + 1}`}
            className="h-20 w-auto rounded-md border border-border object-cover"
          />
        ))}
      </div>
      {saveLine && <p className={`${NOTE} ${saveOutcome?.error ? "!text-danger/80" : ""}`}>{saveLine}</p>}
    </div>
  );
}

/** The whole generation as a list of phases, each showing its own output and — where allowed — an on/off switch. */
export default function FlowView({
  selectionGroups,
  semiPrompt,
  generatedPrompt,
  runs,
  blocked,
  onToggleBlock,
  images,
  saveOutcome,
  isGenerating,
}: FlowViewProps) {
  // Every card starts folded; this holds the ones the user has opened.
  const [opened, setOpened] = useState<ReadonlySet<PhaseId>>(() => new Set());
  const isOpen = (id: PhaseId) => opened.has(id);
  const toggleOpen = (id: PhaseId) =>
    setOpened((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const statusOf = (id: PhaseId): CardStatus => {
    if (blocked.has(id)) return "blocked";
    return id === "enhance" || id === "image" ? runs[id as RunnablePhaseId].status : "done";
  };

  const runBody = (id: RunnablePhaseId, output: ReactNode | null, runningNote: string) => {
    const run = runs[id];
    if (run.status === "running") return <p className={NOTE}>{runningNote}</p>;
    if (run.status === "error") return <p className="px-1 font-mono text-[11px] text-danger/80">{run.error}</p>;
    return output ?? <p className={NOTE}>Not run yet.</p>;
  };

  const bodies: Record<PhaseId, ReactNode> = {
    traits: (
      <div className="space-y-2.5 divide-y divide-border/60 [&>*:not(:first-child)]:pt-2.5">
        {selectionGroups.map((items, index) => (
          <Rows key={index} items={items} />
        ))}
      </div>
    ),
    semi: <PromptBody text={semiPrompt} />,
    enhance: runBody("enhance", generatedPrompt ? <PromptBody text={generatedPrompt} /> : null, "Writing prompt…"),
    image: runBody("image", images.length > 0 ? <ImagesBody images={images} saveOutcome={saveOutcome} /> : null, "Generating image…"),
  };

  return (
    <div className="max-w-2xl space-y-2.5">
      {PHASES.map((phase, index) => (
        <PhaseCard
          key={phase.id}
          index={index + 1}
          label={phase.label}
          status={statusOf(phase.id)}
          open={isOpen(phase.id)}
          onToggleOpen={() => toggleOpen(phase.id)}
          onToggleEnabled={phase.blockable ? () => onToggleBlock(phase.id) : undefined}
          switchDisabled={isGenerating}
        >
          {blocked.has(phase.id) ? <p className={NOTE}>{phase.blockedNote}</p> : bodies[phase.id]}
        </PhaseCard>
      ))}
    </div>
  );
}
