import { TraitTitles } from "@/types/data";
import type { BodyValues } from "@/lib/body/model";
import { LogEntry } from "@/types/logs";
import LogsTab from "./LogsTab";
import OutputTab, { OutputImage } from "./OutputTab";
import LibraryTab from "./LibraryTab";

export type ViewTab = "output" | "logs" | "library";

interface ViewPanelProps {
  seed: string;
  compositionLabel: string;
  artStyleLabel: string;
  ratioLabel: string;
  traitTitles: TraitTitles | null;
  body: BodyValues;
  activeTab: ViewTab;
  logs: LogEntry[];
  images: OutputImage[];
  isGeneratingPrompt: boolean;
  isGeneratingImage: boolean;
  imageError: string | null;
}

/** The bordered, rounded card — which tab shows is now driven by the Dock, not an in-panel header. */
export default function ViewPanel({
  seed,
  compositionLabel,
  artStyleLabel,
  ratioLabel,
  traitTitles,
  body,
  activeTab,
  logs,
  images,
  isGeneratingPrompt,
  isGeneratingImage,
  imageError,
}: ViewPanelProps) {
  return (
    <div className="relative z-0 flex-1 min-h-0 overflow-hidden flex flex-col rounded-2xl border border-border bg-surface p-3">
      {activeTab === "output" && (
        <OutputTab
          images={images}
          isGeneratingPrompt={isGeneratingPrompt}
          isGeneratingImage={isGeneratingImage}
          imageError={imageError}
        />
      )}

      {activeTab === "logs" && (
        <LogsTab
          seed={seed}
          compositionLabel={compositionLabel}
          artStyleLabel={artStyleLabel}
          ratioLabel={ratioLabel}
          traitTitles={traitTitles}
          body={body}
          logs={logs}
        />
      )}

      {activeTab === "library" && <LibraryTab />}
    </div>
  );
}
