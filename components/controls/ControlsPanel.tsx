"use client";

import { memo } from "react";
import type { CharacterSeed } from "@/hooks/page/useCharacterSeed";
import type { OutputSettings } from "@/hooks/page/useGeneratorDraft";
import SkinModifier from "./SkinModifier";
import { SEED_LENGTH } from "@/lib/seed/config";
import ArtStyleSelector from "./ArtStyleSelector";
import BodyModifier from "./BodyModifier";
import FramingSelector from "./FramingSelector";
import RatioSelector from "./RatioSelector";
import SeedEditor from "./SeedEditor";
import TraitGrid from "./TraitGrid";

interface ControlsPanelProps {
  character: CharacterSeed;
  output: OutputSettings;
  disabled: boolean;
}

/**
 * Everything the user picks: seed, framing, ratio, art style, body, skin and traits.
 * The memo skips renders for generation progress; a seed change does re-render it.
 */
export default memo(function ControlsPanel({ character, output, disabled }: ControlsPanelProps) {
  const { fixed, note } = output.mode;
  return (
    <div className="space-y-6">
      {/* Phones: stacked. md+: one row. Each column spans a heading row and a content row, so they line up. */}
      <div className="space-y-6 md:grid md:grid-cols-[minmax(0,1fr)_7rem_7rem] md:gap-x-4 md:gap-y-3 md:space-y-0 xl:grid-cols-[minmax(0,1fr)_11rem_11rem]">
        <SeedEditor
          value={character.seed}
          onChange={character.setSeed}
          maxLength={SEED_LENGTH}
          onReroll={character.reroll}
          disabled={disabled}
        />

        <FramingSelector value={output.framingId} onChange={output.setFramingId} disabled={disabled || fixed !== undefined} />

        <RatioSelector value={output.ratioId} onChange={output.setRatioId} disabled={disabled || fixed !== undefined} />
      </div>

      {note && <p className="px-1 text-[10px] text-muted">{note}</p>}

      <ArtStyleSelector value={output.artStyleId} onChange={output.setArtStyleId} disabled={disabled} />

      <BodyModifier
        body={character.body}
        metrics={character.bodyMetrics}
        onChange={character.changeBody}
        locked={character.lockedBody}
        onToggleLock={character.toggleBodyLock}
        disabled={disabled}
      />

      <SkinModifier editor={character.skin} disabled={disabled} />

      <TraitGrid
        traits={character.traits}
        fixedTraits={fixed?.traits}
        onTraitChange={character.changeTrait}
        onSpecialChange={character.changeSpecial}
        disabled={disabled}
        lockedCats={character.lockedCats}
        onToggleCatLock={character.toggleCatLock}
        lockedSpecialSlots={character.lockedSpecialSlots}
        onToggleSpecialLock={character.toggleSpecialLock}
      />
    </div>
  );
});
