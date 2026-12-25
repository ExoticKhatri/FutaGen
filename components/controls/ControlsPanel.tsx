"use client";

import type { Ref } from "react";
import type { CharacterSeed } from "@/hooks/useCharacterSeed";
import { CHARACTER_COUNT } from "@/lib/seed/active";
import { seedLengthForCount } from "@/lib/seed/seedEngine";
import type { TraitTitles } from "@/types/data";
import ArtStyleSelector from "./ArtStyleSelector";
import CompositionSelector from "./CompositionSelector";
import RatioSelector from "./RatioSelector";
import SeedEditor, { type SeedEditorHandle } from "./SeedEditor";
import TraitGrid from "./TraitGrid";
import BodyPanel from "./body/BodyPanel";

interface ControlsPanelProps {
  character: CharacterSeed;
  compositionId: string;
  onCompositionChange: (id: string) => void;
  ratioId: string;
  onRatioChange: (id: string) => void;
  artStyleId: string;
  onArtStyleChange: (id: string) => void;
  onResolvedTitles: (titles: TraitTitles) => void;
  /** Called with every rerolled seed, so the log can keep a history of them. */
  onRandomize: (seed: string) => void;
  /** Lets the Dock's reroll button trigger the seed editor's randomize. */
  seedEditorRef: Ref<SeedEditorHandle>;
  disabled: boolean;
}

/** Everything the user picks: seed, framing, ratio, art style, body and traits. */
export default function ControlsPanel({
  character,
  compositionId,
  onCompositionChange,
  ratioId,
  onRatioChange,
  artStyleId,
  onArtStyleChange,
  onResolvedTitles,
  onRandomize,
  seedEditorRef,
  disabled,
}: ControlsPanelProps) {
  return (
    <div className="space-y-6">
      {/* Phones: stacked, each selector a single row. md+: seed, composition and ratio share one row, the
          latter two as 2x2 grids (narrow columns at md, wider from xl). */}
      <div className="space-y-6 md:grid md:grid-cols-[minmax(0,1fr)_7rem_7rem] xl:grid-cols-[minmax(0,1fr)_11rem_11rem] md:items-stretch md:gap-4 md:space-y-0">
        <SeedEditor
          ref={seedEditorRef}
          onSeedUpdate={character.setSeed}
          currentSeed={character.seed}
          maxLength={seedLengthForCount(CHARACTER_COUNT)}
          characterCount={CHARACTER_COUNT}
          disable={disabled}
          buildRandomSeed={character.rerollSeed}
          onRandomize={onRandomize}
        />

        <CompositionSelector activeId={compositionId} setComp={onCompositionChange} disable={disabled} />

        <RatioSelector activeId={ratioId} setRatio={onRatioChange} disable={disabled} />
      </div>

      <ArtStyleSelector value={artStyleId} onChange={onArtStyleChange} disable={disabled} />

      <BodyPanel
        body={character.body}
        metrics={character.bodyMetrics}
        onChange={character.changeBody}
        locked={character.lockedBody}
        onToggleLock={character.toggleBodyLock}
        disabled={disabled}
      />

      <TraitGrid
        seed={character.seed}
        onSeedChange={character.setSeed}
        characterCount={CHARACTER_COUNT}
        activeCharacterIndex={0}
        onActiveCharacterChange={() => {}}
        onResolvedTitles={onResolvedTitles}
        disabled={disabled}
        lockedCats={character.lockedCats}
        onToggleCatLock={character.toggleCatLock}
        lockedSpecialSlots={character.lockedSpecialSlots}
        onToggleSpecialLock={character.toggleSpecialLock}
      />
    </div>
  );
}
