"use client";

import { memo, useCallback, useMemo } from "react";
import { Palette } from "lucide-react";
import GraphSelector from "@/components/ui/inputs/GraphSelector";
import LockableBlock from "@/components/ui/inputs/LockableBlock";
import SliderSelector from "@/components/ui/inputs/SliderSelector";
import Section from "@/components/ui/layout/Section";
import TwoUp from "@/components/ui/layout/TwoUp";
import type { SkinEditor } from "@/hooks/page/useSkin";
import { saturationHexes } from "@/lib/skin/colour";
import { stepForScore, STEP_MAX } from "@/lib/skin/model";
import { BANDS, SURFACES } from "@/lib/skin/options";
import type { SkinControl } from "@/lib/skin/roll";
import ColourBackdrop from "./ColourBackdrop";
import SkinFeature from "./SkinFeature";

const BAND_TICKS = BANDS.map((band) => ({ value: stepForScore(band.from), label: band.label }));
const COLOUR_AXES = { x: ["Rosy", "Golden"], y: ["Dark", "Light"] } as const;
const SURFACE_AXES = { x: ["Soft", "Hard"], y: ["Matte", "Glossy"] } as const;

interface SkinModifierProps {
  editor: SkinEditor;
  disabled?: boolean;
}

/** The skin controls: uncanny score, colour, material and one feature with its place, colour and glow, each lockable against reroll. */
export default memo(function SkinModifier({ editor, disabled = false }: SkinModifierProps) {
  const { values, skin, locked, toggleLock, change } = editor;
  const { hue, saturation, lightness } = values;
  const { score } = skin;
  const lock = (control: SkinControl) => ({ locked: locked.has(control), onToggleLock: () => toggleLock(control), disabled });
  const uncannyText = `${score} · ${skin.band.label}`;
  const colourText = `${skin.colour.name} · ${skin.colour.hex}`;

  const changeUncanny = useCallback((uncanny: number) => change({ uncanny }), [change]);
  const changeColour = useCallback((h: number, l: number) => change({ hue: h, lightness: l }), [change]);
  const changeSaturation = useCallback((s: number) => change({ saturation: s }), [change]);
  const changeSurface = useCallback((hardness: number, gloss: number) => change({ hardness, gloss }), [change]);

  const backdrop = useMemo(() => <ColourBackdrop score={score} saturation={saturation} />, [score, saturation]);
  const { hex } = skin.colour;
  const saturationColours = useMemo(
    () => ({ track: saturationHexes({ hue, lightness }, score, STEP_MAX), thumb: hex }),
    [hue, lightness, score, hex]
  );

  return (
    <Section icon={<Palette size={12} />} title="Skin" dimmed={disabled}>
      <div className="space-y-4">
        <LockableBlock label="Uncanny" value={uncannyText} {...lock("uncanny")}>
          <SliderSelector min={0} max={STEP_MAX} value={values.uncanny} onChange={changeUncanny} ariaLabel="Uncanny score" valueText={uncannyText} ticks={BAND_TICKS} disabled={disabled} />
        </LockableBlock>

        <TwoUp>
          <LockableBlock label="Colour" value={colourText} {...lock("colour")}>
            <GraphSelector
              backdrop={backdrop}
              dotColour={hex}
              steps={STEP_MAX}
              x={hue}
              y={lightness}
              onChange={changeColour}
              xAxis={COLOUR_AXES.x}
              yAxis={COLOUR_AXES.y}
              ariaLabel="Skin colour: left and right for hue, up and down for lightness"
              valueText={colourText}
              disabled={disabled}
            />
            <SliderSelector min={0} max={STEP_MAX} value={saturation} onChange={changeSaturation} colours={saturationColours} ariaLabel="Saturation" valueText={colourText} disabled={disabled} />
          </LockableBlock>
          <LockableBlock label="Material" value={skin.surface.label} {...lock("surface")}>
            <GraphSelector
              cells={SURFACES}
              steps={STEP_MAX}
              x={skin.hardness}
              y={skin.gloss}
              onChange={changeSurface}
              xAxis={SURFACE_AXES.x}
              yAxis={SURFACE_AXES.y}
              ariaLabel="Material: left and right for hardness, up and down for gloss"
              valueText={skin.surface.label}
              disabled={disabled}
            />
          </LockableBlock>
        </TwoUp>

        <SkinFeature
          skin={skin}
          stored={values.feature}
          colourStep={values.featureColour}
          locked={locked}
          onToggleLock={toggleLock}
          onChange={change}
          disabled={disabled}
        />
      </div>
    </Section>
  );
});
