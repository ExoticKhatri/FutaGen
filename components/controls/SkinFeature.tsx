"use client";

import { memo, useCallback, useMemo } from "react";
import Dropdown from "@/components/ui/inputs/Dropdown";
import LockableBlock from "@/components/ui/inputs/LockableBlock";
import SliderSelector from "@/components/ui/inputs/SliderSelector";
import TwoUp from "@/components/ui/layout/TwoUp";
import { FEATURE_COLOURS } from "@/lib/skin/colour";
import { STEP_MAX, type ResolvedSkin, type SkinValues } from "@/lib/skin/model";
import { FEATURES, GLOWS, ZONES } from "@/lib/skin/options";
import type { SkinControl } from "@/lib/skin/roll";

const ZONE_OPTIONS = ZONES.map((zone, i) => ({ value: String(i), label: zone.label }));
const GLOW_TICKS = GLOWS.map((glow, i) => ({ value: i, label: glow.label }));
const COLOUR_TRACK = FEATURE_COLOURS.map((colour) => colour.hex);
/** Black starts the track; the pure hues follow the inks and metals. */
const hueTick = (hue: number, label: string) => ({ value: FEATURE_COLOURS.findLastIndex((colour) => colour.h === hue), label });
const COLOUR_TICKS = [
  { value: 0, label: "Black" },
  hueTick(0, "Red"),
  hueTick(60, "Yellow"),
  hueTick(120, "Green"),
  hueTick(240, "Blue"),
  hueTick(300, "Magenta"),
];

/** Menu entries; one that is too strange for the score says how far picking it raises the score. */
const featureOptions = (score: number) =>
  FEATURES.map((o, i) => ({
    value: String(i),
    label: o.label,
    hint: o.from > score ? `${o.hint} · raises uncanny to ${o.from}` : o.hint,
  }));

interface SkinFeatureProps {
  skin: ResolvedSkin;
  /** The stored feature, which the score may be holding back. */
  stored: number;
  colourStep: number;
  locked: ReadonlySet<SkinControl>;
  disabled: boolean;
  onToggleLock: (control: SkinControl) => void;
  onChange: (patch: Partial<SkinValues>) => void;
}

/** The one special thing about her skin: what it is and where, then its colour and glow. */
export default memo(function SkinFeature({ skin, stored, colourStep, locked, disabled, onToggleLock, onChange }: SkinFeatureProps) {
  const options = useMemo(() => featureOptions(skin.score), [skin.score]);
  const { name, hex } = skin.featureColour;
  const colours = useMemo(() => ({ track: COLOUR_TRACK, thumb: hex }), [hex]);
  const changeFeature = useCallback((v: string) => onChange({ feature: Number(v) }), [onChange]);
  const changeZone = useCallback((v: string) => onChange({ zone: Number(v) }), [onChange]);
  const changeColour = useCallback((featureColour: number) => onChange({ featureColour }), [onChange]);
  const changeGlow = useCallback((glow: number) => onChange({ glow }), [onChange]);

  const lock = (control: SkinControl) => ({ locked: locked.has(control), onToggleLock: () => onToggleLock(control), disabled });
  const hasFeature = skin.feature > 0;
  const hasPlace = hasFeature && !skin.featureOption.fixedPlace;
  const glowText = GLOWS[skin.glow].label;

  return (
    <div className="space-y-4">
      <TwoUp>
        <div className={hasPlace ? "" : "col-span-full"}>
          <Dropdown label="Skin feature" value={String(skin.feature)} options={options} onChange={changeFeature} showHints {...lock("feature")} />
        </div>
        {hasPlace && <Dropdown label="Where" value={String(skin.zone)} options={ZONE_OPTIONS} onChange={changeZone} {...lock("zone")} />}
      </TwoUp>
      {stored !== skin.feature && (
        <p className="px-1 text-[10px] text-muted">
          {FEATURES[stored].label}: needs a score of {FEATURES[stored].from}
        </p>
      )}
      {hasFeature && (
        <TwoUp>
          <LockableBlock label="Feature colour" value={skin.usesFeatureColour ? name : "skin tone until it glows"} {...lock("featureColour")}>
            <SliderSelector min={0} max={STEP_MAX} value={colourStep} onChange={changeColour} colours={colours} ticks={COLOUR_TICKS} ariaLabel="Feature colour" valueText={name} disabled={disabled} />
          </LockableBlock>
          <LockableBlock label="Glow" value={glowText} {...lock("glow")}>
            <SliderSelector min={0} max={GLOWS.length - 1} value={skin.glow} onChange={changeGlow} ticks={GLOW_TICKS} ariaLabel="Glow" valueText={glowText} disabled={disabled} />
          </LockableBlock>
        </TwoUp>
      )}
    </div>
  );
});
