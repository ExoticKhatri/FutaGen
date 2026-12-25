"use client";

import { useMemo, useRef, useState } from "react";
import { hasRunnablePhase } from "@/lib/flow/phases";
import { buildSelectionGroups } from "@/lib/flow/selection";
import { GENERATOR_CONFIG } from "@/lib/seed/config";
import { DEFAULT_ASPECT_RATIO_ID } from "@/lib/image/aspectRatio";
import { buildImagePrompt } from "@/lib/prompt/promptBuilder";
import type { PromptRequirements } from "@/lib/prompt/rules";
import { DEFAULT_ART_STYLE_ID, resolveSelection } from "@/lib/selection";
import ControlsPanel from "@/components/controls/ControlsPanel";
import type { SeedEditorHandle } from "@/components/controls/SeedEditor";
import type { LogsView } from "@/components/view/LogsTab";
import ViewPanel, { ViewTab } from "@/components/view/ViewPanel";
import SettingsModal from "@/components/dock/SettingsModal";
import { Dock } from "@/components/dock/Dock";
import { TraitTitles } from "@/types/data";
import { useAppSettings } from "@/hooks/useAppSettings";
import { useCharacterSeed } from "@/hooks/useCharacterSeed";
import { useFlowPlan } from "@/hooks/useFlowPlan";
import { useGeneration } from "@/hooks/useGeneration";

export default function Home() {
  const [comp, setComp] = useState<string>(GENERATOR_CONFIG.COMPOSITIONS[0].id);
  const [ratioId, setRatioId] = useState(DEFAULT_ASPECT_RATIO_ID);
  const [artStyleId, setArtStyleId] = useState(DEFAULT_ART_STYLE_ID);
  const [traitTitles, setTraitTitles] = useState<TraitTitles | null>(null);
  const [activeTab, setActiveTab] = useState<ViewTab>("logs");
  const [logsView, setLogsView] = useState<LogsView>("log");
  const [settingsOpen, setSettingsOpen] = useState(false);

  const character = useCharacterSeed();
  const { seed, body } = character;
  const { settings, saveSettings, envKeys } = useAppSettings();
  const generation = useGeneration(settings);
  const plan = useFlowPlan();
  const seedEditorRef = useRef<SeedEditorHandle>(null);

  const selection = useMemo(() => resolveSelection(comp, artStyleId, ratioId), [comp, artStyleId, ratioId]);
  const compositionLabel = selection.composition.label;
  const artStyleLabel = selection.artStyle.label;
  const ratioLabel = selection.ratio.label;

  const requirements = useMemo<PromptRequirements>(
    () => ({
      artStyleLabel,
      artStyleDescription: selection.artStyle.description,
      compositionLabel,
      compositionId: comp,
    }),
    [artStyleLabel, selection.artStyle.description, compositionLabel, comp]
  );
  const semiPrompt = useMemo(() => buildImagePrompt({ ...requirements, traitTitles, body }), [requirements, traitTitles, body]);

  const selectionGroups = useMemo(
    () => buildSelectionGroups({ seed, compositionLabel, artStyleLabel, ratioLabel, traitTitles, body }),
    [seed, compositionLabel, artStyleLabel, ratioLabel, traitTitles, body]
  );

  const controlsDisabled = generation.isGenerating;

  const handleReroll = () => {
    if (controlsDisabled) return;
    seedEditorRef.current?.triggerRandomize();
  };

  // Dock's single "Generate" button: runs the phases that are not blocked. The Output tab shows the
  // image as it comes; with image generation blocked there is nothing to show there, so the Flow does.
  const handleGenerate = async () => {
    if (plan.blocked.has("image")) {
      setActiveTab("logs");
      setLogsView("flow");
    } else {
      setActiveTab("output");
    }
    await generation.generate({ seed, semiPrompt, requirements, selection, traitTitles, body }, plan.blocked);
  };

  return (
    <div className="flex min-h-dvh flex-col gap-4 bg-background p-4 md:h-dvh md:flex-row xl:gap-6 xl:p-6  2xl:gap-8 2xl:p-8">
      {/* Review panel — on top when stacked (mobile), on the left on desktop. On phones it fills the screen
          (minus the page padding and the floating dock) so its tabs have a fixed height to scroll within. */}
      <section className="order-1 flex h-[calc(100dvh-7rem)] w-full flex-col md:order-1 md:h-full md:w-2/5">
        <ViewPanel
          seed={seed}
          logsView={logsView}
          onLogsViewChange={setLogsView}
          flow={{
            selectionGroups,
            semiPrompt,
            generatedPrompt: generation.generatedPrompt,
            runs: generation.phaseRuns,
            blocked: plan.blocked,
            onToggleBlock: plan.toggle,
            images: generation.images,
            saveOutcome: generation.saveOutcome,
            isGenerating: generation.isGenerating,
          }}
          onClearLogs={() => generation.clearLogs(seed)}
          onUseSeed={character.setSeed}
          activeTab={activeTab}
          logs={generation.logs}
          images={generation.images}
          isGeneratingPrompt={generation.isGeneratingPrompt}
          isGeneratingImage={generation.isGeneratingImage}
          imageError={generation.imageError}
        />

        <Dock
          onReroll={handleReroll}
          onOpenSettings={() => setSettingsOpen(true)}
          onGenerate={handleGenerate}
          isGenerating={generation.isGenerating}
          nothingToRun={!hasRunnablePhase(plan.blocked)}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      </section>

      {/* Control panel — below the review panel when stacked, on the right on desktop. */}
      <section className="order-2 w-full md:order-2 md:h-full md:min-h-0 md:w-3/5 md:overflow-y-auto md:pt-2">
        <ControlsPanel
          character={character}
          compositionId={comp}
          onCompositionChange={setComp}
          ratioId={ratioId}
          onRatioChange={setRatioId}
          artStyleId={artStyleId}
          onArtStyleChange={setArtStyleId}
          onResolvedTitles={setTraitTitles}
          onRandomize={generation.logSeed}
          seedEditorRef={seedEditorRef}
          disabled={controlsDisabled}
        />
      </section>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onSave={saveSettings}
        envKeys={envKeys}
      />
    </div>
  );
}
