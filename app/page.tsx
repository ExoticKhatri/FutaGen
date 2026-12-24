"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { GENERATOR_CONFIG } from "@/lib/seed/config";
import { deriveMetrics, type BodyControl, type BodyValues } from "@/lib/body/model";
import { rollBody } from "@/lib/body/roll";
import { ART_STYLES } from "@/lib/artStyles";
import {
  decodeSeed,
  encodeSeed,
  encodeSpecialCount,
  encodeSpecialSlot,
  getNumSpecialTraits,
  getRawSpecialSlot,
  readBody,
  seedLengthForCount,
  writeBody,
} from "@/lib/seed/seedEngine";
import { generateRandomSeed } from "@/lib/seed/seedGen";
import { ASPECT_RATIOS, DEFAULT_ASPECT_RATIO_ID } from "@/lib/image/aspectRatio";
import { buildImagePrompt } from "@/lib/prompt/promptBuilder";
import { withRequirements, type PromptRequirements } from "@/lib/prompt/rules";
import { buildGenerationMeta } from "@/lib/library/buildMeta";
import { generatePrompt, generateImages } from "@/services/aiService";
import SeedEditor from "@/components/controls/SeedEditor";
import CompositionSelector from "@/components/controls/CompositionSelector";
import RatioSelector from "@/components/controls/RatioSelector";
import ArtStyleSelector from "@/components/controls/ArtStyleSelector";
import TraitGrid from "@/components/controls/TraitGrid";
import BodyPanel from "@/components/controls/body/BodyPanel";
import ViewPanel, { ViewTab } from "@/components/view/ViewPanel";
import SettingsModal from "@/components/dock/SettingsModal";
import { Dock } from "@/components/dock/Dock";
import { TraitTitles } from "@/types/data";
import { TraitCategory } from "@/types/traits";
import { LogEntry } from "@/types/logs";
import { useAppSettings } from "@/hooks/useAppSettings";
import { OutputImage } from "@/components/view/OutputTab";

type StandardTraitCategory = Exclude<TraitCategory, "special">;

interface SeedEditorHandle {
  triggerRandomize: () => void;
}

const CHARACTER_COUNT = GENERATOR_CONFIG.SEED.MIN_CHARACTERS;
/** Only the first character is edited for now; locks and the body panel apply to its block. */
const CHARACTER_INDEX = 0;

export default function Home() {
  const [seed, setSeed] = useState("");
  const [comp, setComp] = useState(GENERATOR_CONFIG.COMPOSITIONS[0].id);
  const [ratioId, setRatioId] = useState(DEFAULT_ASPECT_RATIO_ID);
  const [artStyleId, setArtStyleId] = useState(
    () => ART_STYLES.find((s) => s.id === "anime_suzume" && s.enabled)?.id ?? ART_STYLES.find((s) => s.enabled)?.id ?? ""
  );
  const [traitTitles, setTraitTitles] = useState<TraitTitles | null>(null);

  // Locked traits are skipped by reroll — their current seed segment gets
  // re-applied onto the freshly randomized seed instead of being replaced.
  const [lockedCats, setLockedCats] = useState<ReadonlySet<StandardTraitCategory>>(new Set());
  const [lockedSpecialSlots, setLockedSpecialSlots] = useState<ReadonlySet<number>>(new Set());
  const [lockedBody, setLockedBody] = useState<ReadonlySet<BodyControl>>(new Set());

  const [activeTab, setActiveTab] = useState<ViewTab>("logs");
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState(false);

  const [images, setImages] = useState<OutputImage[]>([]);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const { settings, saveSettings, envKeys } = useAppSettings();

  const seedEditorRef = useRef<SeedEditorHandle>(null);

  const compositionLabel = GENERATOR_CONFIG.COMPOSITIONS.find((c) => c.id === comp)?.label ?? comp;
  const artStyle = ART_STYLES.find((s) => s.id === artStyleId);
  const artStyleLabel = artStyle?.label ?? "";
  const artStyleDescription = artStyle?.description ?? "";
  const ratioLabel = ASPECT_RATIOS.find((r) => r.id === ratioId)?.label ?? ratioId;

  // The body lives in the seed itself — it is decoded from there, never stored separately.
  const body = useMemo(() => readBody(seed, CHARACTER_INDEX), [seed]);
  const bodyMetrics = useMemo(() => deriveMetrics(body), [body]);

  const semiPrompt = useMemo(
    () => buildImagePrompt({ artStyleLabel, artStyleDescription, compositionLabel, compositionId: comp, traitTitles, body }),
    [artStyleLabel, artStyleDescription, compositionLabel, comp, traitTitles, body]
  );
  const requirements = useMemo<PromptRequirements>(
    () => ({ artStyleLabel, artStyleDescription, compositionLabel, compositionId: comp }),
    [artStyleLabel, artStyleDescription, compositionLabel, comp]
  );

  const isGenerating = isGeneratingPrompt || isGeneratingImage;
  const controlsDisabled = isGenerating;

  const pushLog = useCallback((message: string, level: LogEntry["level"] = "info", prompt?: string) => {
    setLogs((prev) => [...prev, { id: crypto.randomUUID(), message, level, timestamp: Date.now(), prompt }]);
  }, []);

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

  const toggleBodyLock = useCallback((control: BodyControl) => {
    setLockedBody((prev) => {
      const next = new Set(prev);
      if (next.has(control)) {
        next.delete(control);
      } else {
        next.add(control);
      }
      return next;
    });
  }, []);

  const handleBodyChange = useCallback(
    (patch: Partial<BodyValues>) => setSeed(writeBody(seed, CHARACTER_INDEX, { ...body, ...patch })),
    [seed, body]
  );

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
    const charIdx = CHARACTER_INDEX;

    // A fresh seed already carries a freshly rolled body; only re-roll it when
    // some body controls are locked, so those keep their current values.
    if (lockedBody.size > 0) {
      newSeed = writeBody(newSeed, charIdx, rollBody(readBody(seed, charIdx), lockedBody));
    }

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
  }, [seed, lockedCats, lockedSpecialSlots, lockedBody]);

  const handleReroll = () => {
    if (controlsDisabled) return;
    seedEditorRef.current?.triggerRandomize();
  };

  // Returns the enhanced prompt on success, or null on failure — never relies on
  // React state having flushed, so callers can chain straight into image generation.
  const runPromptGeneration = async (): Promise<string | null> => {
    setIsGeneratingPrompt(true);

    const result = await generatePrompt(semiPrompt, settings);

    setIsGeneratingPrompt(false);
    if (result.error || !result.prompt) {
      pushLog(`Prompt generation failed: ${result.error ?? "empty prompt"}`, "error", semiPrompt);
      return null;
    }
    pushLog("Prompt generated");
    // The enhancer can still drop a rule while rewriting, so the key ones are restated in code.
    return withRequirements(result.prompt, requirements);
  };

  const runImageGeneration = async (prompt: string) => {
    setIsGeneratingImage(true);
    setImageError(null);

    const meta = buildGenerationMeta({
      seed,
      composition: { id: comp, label: compositionLabel },
      artStyle: { id: artStyleId, label: artStyleLabel },
      ratio: { id: ratioId, label: ratioLabel },
      traitTitles,
      body,
      semiPrompt,
      prompt,
      settings,
    });
    const result = await generateImages(prompt, settings, ratioId, meta);

    if (result.error) {
      setImageError(result.error);
      pushLog(`Image generation failed: ${result.error}`, "error", prompt);
    } else {
      setImages(result.images);
      pushLog(`Image generated (${result.images.length})`);
      if (result.save.error) {
        pushLog(`Library: saved ${result.save.saved}/${result.images.length} — ${result.save.error}`, "error");
      } else {
        pushLog(`Saved ${result.save.saved} image(s) to the library`);
      }
    }
    setIsGeneratingImage(false);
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
      <section className="order-1 flex w-full flex-col md:order-1 md:h-full md:min-h-0 md:w-2/5">
        <ViewPanel
          seed={seed}
          compositionLabel={compositionLabel}
          artStyleLabel={artStyleLabel}
          ratioLabel={ratioLabel}
          traitTitles={traitTitles}
          body={body}
          activeTab={activeTab}
          logs={logs}
          images={images}
          isGeneratingPrompt={isGeneratingPrompt}
          isGeneratingImage={isGeneratingImage}
          imageError={imageError}
        />

        <Dock
          onReroll={handleReroll}
          onOpenSettings={() => setSettingsOpen(true)}
          onGenerate={handleGenerateFull}
          isGenerating={isGenerating}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      </section>

      {/* Control panel — below the review panel when stacked, on the right on desktop. */}
      <section className="order-2 w-full space-y-6 md:order-2 md:h-full md:min-h-0 md:w-3/5 md:overflow-y-auto md:pt-2">
        {/* Phones: stacked, each selector a single row. md+: seed, composition and ratio share one row, the
            latter two as 2x2 grids (narrow columns at md, wider from xl). */}
        <div className="space-y-6 md:grid md:grid-cols-[minmax(0,1fr)_7rem_7rem] xl:grid-cols-[minmax(0,1fr)_11rem_11rem] md:items-stretch md:gap-4 md:space-y-0">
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
        </div>

        <ArtStyleSelector value={artStyleId} onChange={setArtStyleId} disable={controlsDisabled} />

        <BodyPanel
          body={body}
          metrics={bodyMetrics}
          onChange={handleBodyChange}
          locked={lockedBody}
          onToggleLock={toggleBodyLock}
          disabled={controlsDisabled}
        />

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
