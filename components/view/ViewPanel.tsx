import { TraitTitles } from "@/types/data";
import TraitsTab from "./TraitsTab";
import OutputTab, { OutputImage } from "./OutputTab";

export type ViewTab = "traits" | "output";

interface ViewPanelProps {
  seed: string;
  compositionLabel: string;
  artStyleLabel: string;
  traitTitles: TraitTitles | null;
  semiPrompt: string;
  activeTab: ViewTab;
  enhancedPrompt: string | null;
  isGeneratingPrompt: boolean;
  promptError: string | null;
  onGeneratePrompt: () => void;
  images: OutputImage[];
  isGeneratingImage: boolean;
  imageError: string | null;
  onGenerateImage: () => void;
  /** Forces both tabs' generate buttons disabled regardless of generation state (e.g. a dev/preview lock). */
  forceLocked?: boolean;
}

/** The bordered, rounded card that sits beneath TabHeader — the two are rendered as siblings so the tabs can overlap its top edge. */
export default function ViewPanel({
  seed,
  compositionLabel,
  artStyleLabel,
  traitTitles,
  semiPrompt,
  activeTab,
  enhancedPrompt,
  isGeneratingPrompt,
  promptError,
  onGeneratePrompt,
  images,
  isGeneratingImage,
  imageError,
  onGenerateImage,
  forceLocked = false,
}: ViewPanelProps) {
  // Cross-lock: a generation step running in one tab disables the other tab's
  // generate button too, so the user can't kick off a second, conflicting step.
  const locked = isGeneratingPrompt || isGeneratingImage || forceLocked;

  return (
    <div
      className={`relative z-0 flex-1 min-h-0 overflow-hidden flex flex-col rounded-2xl border border-border bg-surface p-4 ${
        activeTab === "output" ? "rounded-tr-none" : ""
      }`}
    >
      {activeTab === "traits" && (
        <TraitsTab
          seed={seed}
          compositionLabel={compositionLabel}
          artStyleLabel={artStyleLabel}
          traitTitles={traitTitles}
          semiPrompt={semiPrompt}
          enhancedPrompt={enhancedPrompt}
          isGeneratingPrompt={isGeneratingPrompt}
          promptError={promptError}
          onGeneratePrompt={onGeneratePrompt}
          locked={locked}
        />
      )}

      {activeTab === "output" && (
        <OutputTab
          images={images}
          isGenerating={isGeneratingImage}
          error={imageError}
          canGenerate={!!(enhancedPrompt ?? semiPrompt).trim()}
          onGenerate={onGenerateImage}
          locked={locked}
        />
      )}
    </div>
  );
}
