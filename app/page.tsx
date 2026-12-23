"use client";

import { useMemo, useRef, useState } from "react";
import { GENERATOR_CONFIG } from "@/lib/config";
import { seedLengthForCount } from "@/lib/seedEngine";
import { buildImagePrompt } from "@/lib/promptBuilder";
import { enhanceImagePrompt } from "@/actions/enhance_prompt";
import { enhanceImagePromptGemini } from "@/actions/enhance_prompt_gemini";
import { generateDemonLadyImage } from "@/actions/generate_image";
import { generateDemonLadyImageOpenAI } from "@/actions/generate_image_openai";
import SeedEditor from "@/components/Controls/SeedEditor";
import CompositionSelector from "@/components/Controls/CompositionSelector";
import TraitGrid from "@/components/Controls/TraitSelector";
import ViewPanel, { ViewTab } from "@/components/view/ViewPanel";
import TabHeader from "@/components/view/TabHeader";
import SettingsModal from "@/components/dock/SettingsModal";
import { Dock } from "@/components/Dock";
import { TraitTitles } from "@/types/data";
import { useAppSettings } from "@/lib/useAppSettings";
import { OutputImage } from "@/components/view/OutputTab";

interface SeedEditorHandle {
  triggerRandomize: () => void;
}

const CHARACTER_COUNT = GENERATOR_CONFIG.SEED.MIN_CHARACTERS;

export default function Home() {
  const [seed, setSeed] = useState("");
  const [comp, setComp] = useState(GENERATOR_CONFIG.COMPOSITIONS[0].id);
  const [traitTitles, setTraitTitles] = useState<TraitTitles | null>(null);

  const [activeTab, setActiveTab] = useState<ViewTab>("traits");
  const [enhancedPrompt, setEnhancedPrompt] = useState<string | null>(null);
  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState(false);
  const [promptError, setPromptError] = useState<string | null>(null);

  const [images, setImages] = useState<OutputImage[]>([]);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const { settings, saveSettings, envKeys } = useAppSettings();

  // Dev/preview toggle: forces every control into its disabled state on demand.
  const [previewLocked, setPreviewLocked] = useState(false);

  const seedEditorRef = useRef<SeedEditorHandle>(null);

  const compositionLabel = GENERATOR_CONFIG.COMPOSITIONS.find((c) => c.id === comp)?.label ?? comp;
  // Only one art style is enabled right now — use it directly until a StyleSelector exists.
  const artStyleLabel = GENERATOR_CONFIG.ART_STYLES.find((s) => s.enabled)?.label ?? "";

  const semiPrompt = useMemo(
    () => buildImagePrompt({ artStyleLabel, compositionLabel, compositionId: comp, traitTitles }),
    [artStyleLabel, compositionLabel, comp, traitTitles]
  );

  const isGenerating = isGeneratingPrompt || isGeneratingImage;
  const controlsDisabled = isGenerating || previewLocked;

  const handleReroll = () => {
    if (controlsDisabled) return;
    seedEditorRef.current?.triggerRandomize();
  };

  // Returns the enhanced prompt on success, or null on failure — never relies on
  // React state having flushed, so callers can chain straight into image generation.
  const runPromptGeneration = async (): Promise<string | null> => {
    setIsGeneratingPrompt(true);
    setPromptError(null);

    const result =
      settings.promptProvider === "gemini"
        ? await enhanceImagePromptGemini(semiPrompt, settings.geminiKey)
        : await enhanceImagePrompt(semiPrompt, settings.openaiKey);

    if (result.error) {
      setPromptError(result.error);
      setIsGeneratingPrompt(false);
      return null;
    }
    setEnhancedPrompt(result.prompt);
    setIsGeneratingPrompt(false);
    return result.prompt;
  };

  const runImageGeneration = async (prompt: string) => {
    setIsGeneratingImage(true);
    setImageError(null);

    const result =
      settings.imageProvider === "gemini"
        ? await generateDemonLadyImage(prompt, settings.geminiKey, settings.imageCount)
        : await generateDemonLadyImageOpenAI(prompt, settings.openaiKey, settings.imageCount);

    if (result.error) {
      setImageError(result.error);
    } else {
      setImages(result.images);
    }
    setIsGeneratingImage(false);
  };

  const handleGeneratePrompt = async () => {
    await runPromptGeneration();
  };

  const handleGenerateImage = async () => {
    await runImageGeneration(enhancedPrompt ?? semiPrompt);
  };

  // Dock's single "Generate" button: run prompt generation, then feed its fresh
  // result straight into image generation (falls back to the semi prompt if
  // prompt enhancement failed), and jump to the Output tab to show progress.
  const handleGenerateFull = async () => {
    setActiveTab("output");
    const finalPrompt = await runPromptGeneration();
    await runImageGeneration(finalPrompt ?? semiPrompt);
  };

  return (
    <div className="flex min-h-dvh flex-col gap-4 bg-background p-4 pb-24 md:h-dvh md:flex-row md:overflow-hidden md:pb-4">
      {/* Review panel — on top when stacked (mobile), on the right on desktop. */}
      <section className="order-1 flex w-full flex-col md:order-2 md:h-full md:min-h-0 md:w-2/3">
        <TabHeader activeTab={activeTab} onChange={setActiveTab} />

        <ViewPanel
          seed={seed}
          compositionLabel={compositionLabel}
          artStyleLabel={artStyleLabel}
          traitTitles={traitTitles}
          semiPrompt={semiPrompt}
          activeTab={activeTab}
          enhancedPrompt={enhancedPrompt}
          isGeneratingPrompt={isGeneratingPrompt}
          promptError={promptError}
          onGeneratePrompt={handleGeneratePrompt}
          images={images}
          isGeneratingImage={isGeneratingImage}
          imageError={imageError}
          onGenerateImage={handleGenerateImage}
          forceLocked={previewLocked}
        />

        <Dock
          onReroll={handleReroll}
          onOpenSettings={() => setSettingsOpen(true)}
          onGenerate={handleGenerateFull}
          isGenerating={isGenerating}
          previewLocked={previewLocked}
          onTogglePreviewLock={() => setPreviewLocked((v) => !v)}
        />
      </section>

      {/* Control panel — below the review panel when stacked, on the left on desktop. */}
      <section className="order-2 w-full space-y-6 md:order-1 md:h-full md:min-h-0 md:w-1/3 md:overflow-y-auto md:pt-2">
        <SeedEditor
          ref={seedEditorRef}
          onSeedUpdate={setSeed}
          currentSeed={seed}
          maxLength={seedLengthForCount(CHARACTER_COUNT)}
          characterCount={CHARACTER_COUNT}
          disable={controlsDisabled}
        />

        <CompositionSelector activeId={comp} setComp={setComp} disable={controlsDisabled} />

        <TraitGrid
          seed={seed}
          onSeedChange={setSeed}
          characterCount={CHARACTER_COUNT}
          activeCharacterIndex={0}
          onActiveCharacterChange={() => {}}
          onResolvedTitles={setTraitTitles}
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
