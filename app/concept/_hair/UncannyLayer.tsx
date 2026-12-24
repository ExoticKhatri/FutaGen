"use client";

import type { LucideIcon } from "lucide-react";
import {
  Cable,
  CloudFog,
  Droplets,
  Eclipse,
  Feather,
  Flame,
  Gem,
  Mountain,
  Ribbon,
  Shell,
  Snowflake,
  Sparkles,
  Spline,
  Spool,
  Sprout,
  WandSparkles,
  Worm,
  Zap,
} from "lucide-react";
import { ControlBlock, RangeTrack, type Tick } from "@/components/controls/body/controls";
import { CONTROL_LABELS, shows } from "./model";
import { ChipGrid, GateNote, Hint, LayerSection, type LayerProps } from "./parts";
import { curlFamily } from "./shape";
import { byKey } from "./styling";
import { cap } from "./text";
import { MATERIALS, MOTIONS, TRANSFORMS, type MaterialKey } from "./uncanny";

const MATERIAL_ICONS: Readonly<Record<MaterialKey, LucideIcon>> = {
  hair: Spline,
  snakes: Worm,
  silk: Spool,
  flames: Flame,
  smoke: CloudFog,
  ink: Droplets,
  molten: Mountain,
  crystal: Gem,
  vines: Sprout,
  feathers: Feather,
  tentacles: Shell,
  shadow: Eclipse,
  starlight: Sparkles,
  lightning: Zap,
  frost: Snowflake,
  ribbons: Ribbon,
  chrome: Cable,
};

const TRANSFORM_TICKS: readonly Tick[] = TRANSFORMS.map((t, i) => ({ value: i, label: t.label === "Lower half" ? "Half" : t.label }));
const MOTION_TICKS: readonly Tick[] = MOTIONS.map((m, i) => ({ value: i, label: m.label === "Windswept" ? "Wind" : m.label }));

export function UncannyLayer({ hair, onChange, lock }: LayerProps) {
  const material = byKey(MATERIALS, hair.material);
  const transform = TRANSFORMS[hair.transform];
  const motion = MOTIONS[hair.motion];
  const materialOn = shows("material", hair.length);
  const transformOn = materialOn && material.key !== "hair";
  const motionOn = shows("motion", hair.length);

  return (
    <LayerSection icon={WandSparkles} title="Uncanny" note="what it is made of, and how it moves">
      <ControlBlock label={CONTROL_LABELS.material} value={material.label} {...lock("material")}>
        <ChipGrid<MaterialKey>
          chips={MATERIALS.map((m) => ({ key: m.key, label: m.label, icon: MATERIAL_ICONS[m.key] }))}
          isActive={(k) => k === hair.material}
          onPick={(value) => onChange({ material: value })}
          ariaLabel="What the strands are made of"
          className="grid-cols-3 @md:grid-cols-5 @2xl:grid-cols-6"
          disabled={!materialOn}
        />
        {!materialOn ? (
          <GateNote control="material" />
        ) : material.key === "hair" ? (
          <Hint>Ordinary hair. Pick a material to see what the strands turn into.</Hint>
        ) : (
          <Hint>
            {material.look} It keeps the shape above: the same length, {curlFamily(hair.curl)} pattern, volume and style, in the
            chosen colors.
          </Hint>
        )}
      </ControlBlock>

      <div className="grid gap-4 @lg:grid-cols-2">
        <ControlBlock
          label={CONTROL_LABELS.transform}
          value={transformOn ? `${transform.label} · ${transform.pct}%` : "—"}
          {...lock("transform")}
        >
          <RangeTrack
            min={0}
            max={TRANSFORMS.length - 1}
            value={hair.transform}
            onChange={(value) => onChange({ transform: value })}
            ariaLabel="How much of the hair has become the material"
            valueText={`${transform.label}, ${transform.pct} percent`}
            ticks={TRANSFORM_TICKS}
            disabled={!transformOn}
          />
          <Hint>
            {transformOn
              ? `${cap(transform.prompt(material.noun).replace(/^it is /, ""))}.`
              : "Needs a material to turn into. The value is kept until one is picked."}
          </Hint>
        </ControlBlock>

        <ControlBlock label={CONTROL_LABELS.motion} value={motion.label} {...lock("motion")}>
          <RangeTrack
            min={0}
            max={MOTIONS.length - 1}
            value={hair.motion}
            onChange={(value) => onChange({ motion: value })}
            ariaLabel="How the hair moves"
            valueText={motion.label}
            ticks={MOTION_TICKS}
            disabled={!motionOn}
          />
          {motionOn ? <Hint>The hair {motion.prompt}.</Hint> : <GateNote control="motion" />}
        </ControlBlock>
      </div>
    </LayerSection>
  );
}
