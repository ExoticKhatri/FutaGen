import type { ReactNode } from "react";
import { AlertTriangle, Check, Circle, ImageOff, Loader2, MinusCircle } from "lucide-react";
import type { PhaseId, PhaseRuns, RunStatus } from "@/lib/flow/phases";
import ImageCarousel from "./ImageCarousel";

export interface OutputImage {
  imageBase64: string;
  mimeType: string;
}

interface OutputTabProps {
  seed: string;
  images: OutputImage[];
  runs: PhaseRuns;
  blocked: ReadonlySet<PhaseId>;
  /** Generation itself is triggered only from the Dock's Generate button — this tab is status + result only. */
  imageError: string | null;
}

type StepState = RunStatus | "skipped";

const STEP_ICON: Record<StepState, ReactNode> = {
  idle: <Circle size={12} className="text-muted" />,
  running: <Loader2 size={12} className="animate-spin text-accent" />,
  done: <Check size={12} className="text-accent" />,
  error: <AlertTriangle size={12} className="text-danger" />,
  skipped: <MinusCircle size={12} className="text-muted" />,
};

function Step({ state, children }: { state: StepState; children: ReactNode }) {
  const dim = state === "idle" || state === "skipped";
  return (
    <li className={`flex items-center gap-2.5 ${dim ? "text-muted" : "text-foreground/90"}`}>
      {STEP_ICON[state]}
      <span>{children}</span>
    </li>
  );
}

/** Centered in the panel: what the flow is doing right now, step by step. */
function Progress({ seed, runs, blocked }: { seed: string; runs: PhaseRuns; blocked: ReadonlySet<PhaseId> }) {
  const stateOf = (id: "enhance" | "image"): StepState => (blocked.has(id) ? "skipped" : runs[id].status);
  return (
    <ul className="space-y-2.5 text-[9px] font-bold uppercase tracking-[0.2em]">
      <Step state="done">
        Seed loaded <span className="ml-1 font-mono normal-case tracking-normal text-muted">{seed.slice(0, 8)}</span>
      </Step>
      <Step state={stateOf("enhance")}>{blocked.has("enhance") ? "Prompt enhancement skipped" : "Enhancing prompt"}</Step>
      <Step state={stateOf("image")}>Generating image</Step>
    </ul>
  );
}

function CenterMessage({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 items-center justify-center rounded-xl border border-dashed border-border bg-surface-raised/40 p-4">
      {children}
    </div>
  );
}

export default function OutputTab({ seed, images, runs, blocked, imageError }: OutputTabProps) {
  const isGenerating = runs.enhance.status === "running" || runs.image.status === "running";

  if (isGenerating) {
    return (
      <CenterMessage>
        <Progress seed={seed} runs={runs} blocked={blocked} />
      </CenterMessage>
    );
  }

  if (imageError) {
    return (
      <CenterMessage>
        <div className="flex max-w-xs flex-col items-center gap-2 text-center">
          <AlertTriangle size={18} className="text-danger" />
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-danger/90">Image generation failed</span>
          <p className="max-h-32 overflow-y-auto break-words font-mono text-[11px] leading-relaxed text-muted">{imageError}</p>
        </div>
      </CenterMessage>
    );
  }

  if (images.length === 0) {
    return (
      <CenterMessage>
        <div className="flex flex-col items-center gap-2 text-muted">
          <ImageOff size={18} />
          <span className="text-[9px] font-bold uppercase tracking-[0.2em]">No image yet</span>
        </div>
      </CenterMessage>
    );
  }

  // Keyed by the first image so a new generation starts back on its first slide.
  return <ImageCarousel key={images[0].imageBase64.slice(-32)} images={images} />;
}
