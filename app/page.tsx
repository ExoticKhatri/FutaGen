"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { GENERATOR_CONFIG } from "@/lib/seed/config";
import { ART_STYLES } from "@/lib/artStyles";
import {
  decodeSeed,
  encodeSeed,
  encodeSpecialCount,
  encodeSpecialSlot,
  getNumSpecialTraits,
  getRawSpecialSlot,
  seedLengthForCount,
} from "@/lib/seed/seedEngine";
import { generateRandomSeed } from "@/lib/seed/seedGen";
import { DEFAULT_ASPECT_RATIO_ID } from "@/lib/image/aspectRatio";
import { buildImagePrompt } from "@/lib/prompt/promptBuilder";
import { generatePrompt, generateImages } from "@/services/aiService";
import SeedEditor from "@/components/controls/SeedEditor";
import CompositionSelector from "@/components/controls/CompositionSelector";
import RatioSelector from "@/components/controls/RatioSelector";
import ArtStyleSelector from "@/components/controls/ArtStyleSelector";
import TraitGrid from "@/components/controls/TraitGrid";
import ViewPanel, { ViewTab } from "@/components/view/ViewPanel";
import TabHeader from "@/components/view/TabHeader";
import SettingsModal from "@/components/dock/SettingsModal";
import { Dock } from "@/components/dock/Dock";
import { TraitTitles } from "@/types/data";
import { TraitCategory } from "@/types/traits";
import { useAppSettings } from "@/hooks/useAppSettings";
import { OutputImage } from "@/components/view/OutputTab";

type StandardTraitCategory = Exclude<TraitCategory, "special">;

interface SeedEditorHandle {
  triggerRandomize: () => void;
}

const CHARACTER_COUNT = GENERATOR_CONFIG.SEED.MIN_CHARACTERS;

export default function Home() {
  const [seed, setSeed] = useState("");
  const [comp, setComp] = useState(GENERATOR_CONFIG.COMPOSITIONS[0].id);
  const [ratioId, setRatioId] = useState(DEFAULT_ASPECT_RATIO_ID);
  const [artStyleId, setArtStyleId] = useState(
    () => ART_STYLES.find((s) => s.enabled)?.id ?? ART_STYLES[0]?.id ?? ""
  );
  const [traitTitles, setTraitTitles] = useState<TraitTitles | null>(null);

  // Locked traits are skipped by reroll — their current seed segment gets
  // re-applied onto the freshly randomized seed instead of being replaced.
  const [lockedCats, setLockedCats] = useState<ReadonlySet<StandardTraitCategory>>(new Set());
  const [lockedSpecialSlots, setLockedSpecialSlots] = useState<ReadonlySet<number>>(new Set());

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
  const artStyleLabel = ART_STYLES.find((s) => s.id === artStyleId)?.label ?? "";

  const semiPrompt = useMemo(
    () => buildImagePrompt({ artStyleLabel, compositionLabel, compositionId: comp, traitTitles }),
    [artStyleLabel, compositionLabel, comp, traitTitles]
  );

  const isGenerating = isGeneratingPrompt || isGeneratingImage;
  const controlsDisabled = isGenerating || previewLocked;

  const toggleCatLock = useCallback((cat: StandardTraitCategory) => {
    setLockedCats((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) {
        next.delete(cat);
      } else {
        next.add(cat);
      }
      return next;
    });
  }, []);

  const toggleSpecialLock = useCallback((slotIndex: number) => {
    setLockedSpecialSlots((prev) => {
      const next = new Set(prev);
      if (next.has(slotIndex)) {
        next.delete(slotIndex);
      } else {
        next.add(slotIndex);
      }
      return next;
    });
  }, []);

  // Reroll builds a fresh random seed, then writes each locked trait's
  // current segment back onto it — only the character at index 0 is ever
  // edited right now, so locks apply to that block.
  const buildRerollSeed = useCallback((): string => {
    let newSeed = generateRandomSeed(CHARACTER_COUNT);
    const charIdx = 0;

    const decoded = decodeSeed(seed, charIdx);
    lockedCats.forEach((cat) => {
      const rawSegment = decoded[cat];
      if (rawSegment) newSeed = encodeSeed(newSeed, charIdx, cat, rawSegment);
    });

    if (lockedSpecialSlots.size > 0) {
      lockedSpecialSlots.forEach((slotIndex) => {
        const rawSlot = getRawSpecialSlot(seed, charIdx, slotIndex);
        newSeed = encodeSpecialSlot(newSeed, charIdx, slotIndex, rawSlot);
      });
      const maxLockedSlot = Math.max(...lockedSpecialSlots);
      const requiredCount = Math.max(getNumSpecialTraits(newSeed, charIdx), maxLockedSlot + 1);
      newSeed = encodeSpecialCount(newSeed, charIdx, requiredCount);
    }

    return newSeed;
  }, [seed, lockedCats, lockedSpecialSlots]);

  const handleReroll = () => {
    if (controlsDisabled) return;
    seedEditorRef.current?.triggerRandomize();
  };

  // Returns the enhanced prompt on success, or null on failure — never relies on
  // React state having flushed, so callers can chain straight into image generation.
  const runPromptGeneration = async (): Promise<string | null> => {
    setIsGeneratingPrompt(true);
    setPromptError(null);

    const result = await generatePrompt(semiPrompt, settings);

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

    const result = await generateImages(prompt, settings, ratioId);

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
      {/* Review panel — on top when stacked (mobile), on the left on desktop. */}
      <section className="order-1 flex w-full flex-col md:order-1 md:h-full md:min-h-0 md:w-2/3">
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

      {/* Control panel — below the review panel when stacked, on the right on desktop. */}
      <section className="order-2 w-full space-y-6 md:order-2 md:h-full md:min-h-0 md:w-1/3 md:overflow-y-auto md:pt-2">
        <SeedEditor
          ref={seedEditorRef}
          onSeedUpdate={setSeed}
          currentSeed={seed}
          maxLength={seedLengthForCount(CHARACTER_COUNT)}
          characterCount={CHARACTER_COUNT}
          disable={controlsDisabled}
          buildRandomSeed={buildRerollSeed}
        />

        <CompositionSelector activeId={comp} setComp={setComp} disable={controlsDisabled} />

        <RatioSelector activeId={ratioId} setRatio={setRatioId} disable={controlsDisabled} />

        <ArtStyleSelector value={artStyleId} onChange={setArtStyleId} disable={controlsDisabled} />

        <TraitGrid
          seed={seed}
          onSeedChange={setSeed}
          characterCount={CHARACTER_COUNT}
          activeCharacterIndex={0}
          onActiveCharacterChange={() => {}}
          onResolvedTitles={setTraitTitles}
          disabled={controlsDisabled}
          lockedCats={lockedCats}
          onToggleCatLock={toggleCatLock}
          lockedSpecialSlots={lockedSpecialSlots}
          onToggleSpecialLock={toggleSpecialLock}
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
