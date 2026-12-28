"use client";

import { memo, useCallback } from "react";
import { PersonStanding } from "lucide-react";
import GraphSelector from "@/components/ui/inputs/GraphSelector";
import LockableBlock from "@/components/ui/inputs/LockableBlock";
import Section from "@/components/ui/layout/Section";
import SliderSelector from "@/components/ui/inputs/SliderSelector";
import TwoUp from "@/components/ui/layout/TwoUp";
import {
  ARIA,
  BUILD_AXES,
  BUST_TICKS,
  GLUTE_TICKS,
  HEIGHT_TICKS,
  SILHOUETTE_AXES,
  TYPICAL_TITLE,
} from "@/lib/body/controls";
import {
  AXIS_MAX,
  BUILD_GRID,
  BUST,
  GLUTES,
  HEIGHT_IN,
  SILHOUETTE_GRID,
  TYPICAL,
  feetInches,
  type BodyControl,
  type BodyMetrics,
  type BodyValues,
} from "@/lib/body/model";

const BUILD_MARKER = { x: TYPICAL.mass, y: TYPICAL.muscle, title: TYPICAL_TITLE } as const;
const SILHOUETTE_MARKER = { x: TYPICAL.balance, y: TYPICAL.waist, title: TYPICAL_TITLE } as const;

/** What every control receives. The callbacks keep one identity, so a control re-renders only when its own value changes. */
interface ControlProps {
  locked: boolean;
  disabled: boolean;
  onChange: (patch: Partial<BodyValues>) => void;
  onToggleLock: (control: BodyControl) => void;
}

function HeightControl({ locked, disabled, onChange, onToggleLock, heightIn, band }: ControlProps & { heightIn: number; band: string }) {
  const toggle = useCallback(() => onToggleLock("height"), [onToggleLock]);
  const change = useCallback((value: number) => onChange({ heightIn: value }), [onChange]);
  const text = `${feetInches(heightIn)} · ${band}`;
  return (
    <LockableBlock label="Height" value={text} locked={locked} onToggleLock={toggle} disabled={disabled}>
      <SliderSelector
        min={HEIGHT_IN.min}
        max={HEIGHT_IN.max}
        value={heightIn}
        onChange={change}
        ariaLabel={ARIA.height}
        valueText={text}
        ticks={HEIGHT_TICKS}
        disabled={disabled}
      />
    </LockableBlock>
  );
}

function BuildControl({ locked, disabled, onChange, onToggleLock, mass, muscle, label, musclePct }: ControlProps & { mass: number; muscle: number; label: string; musclePct: number }) {
  const toggle = useCallback(() => onToggleLock("build"), [onToggleLock]);
  const change = useCallback((m: number, f: number) => onChange({ mass: m, muscle: f }), [onChange]);
  return (
    <LockableBlock label="Build" value={label} locked={locked} onToggleLock={toggle} disabled={disabled}>
      <GraphSelector
        cells={BUILD_GRID}
        steps={AXIS_MAX}
        x={mass}
        y={muscle}
        marker={BUILD_MARKER}
        onChange={change}
        xAxis={BUILD_AXES.x}
        yAxis={BUILD_AXES.y}
        ariaLabel={ARIA.build}
        valueText={`${label}, ${musclePct} percent muscle`}
        disabled={disabled}
      />
    </LockableBlock>
  );
}

interface SilhouetteProps {
  balance: number;
  waist: number;
  label: string;
  shoulderHip: number;
  waistHip: number;
}

function SilhouetteControl({ locked, disabled, onChange, onToggleLock, balance, waist, label, shoulderHip, waistHip }: ControlProps & SilhouetteProps) {
  const toggle = useCallback(() => onToggleLock("silhouette"), [onToggleLock]);
  const change = useCallback((b: number, w: number) => onChange({ balance: b, waist: w }), [onChange]);
  return (
    <LockableBlock label="Silhouette" value={label} locked={locked} onToggleLock={toggle} disabled={disabled}>
      <GraphSelector
        cells={SILHOUETTE_GRID}
        steps={AXIS_MAX}
        x={balance}
        y={waist}
        marker={SILHOUETTE_MARKER}
        onChange={change}
        xAxis={SILHOUETTE_AXES.x}
        yAxis={SILHOUETTE_AXES.y}
        ariaLabel={ARIA.silhouette}
        valueText={`${label}, shoulder to hip ${shoulderHip.toFixed(2)}, waist to hip ${waistHip.toFixed(2)}`}
        disabled={disabled}
      />
    </LockableBlock>
  );
}

/** Bust and glutes are the same control over different option lists. */
function FeatureControl({
  control,
  title,
  options,
  ticks,
  ariaLabel,
  value,
  locked,
  disabled,
  onChange,
  onToggleLock,
}: ControlProps & {
  control: "bust" | "glutes";
  title: string;
  options: readonly { label: string }[];
  ticks: typeof BUST_TICKS;
  ariaLabel: string;
  value: number;
}) {
  const toggle = useCallback(() => onToggleLock(control), [onToggleLock, control]);
  const change = useCallback((next: number) => onChange({ [control]: next }), [onChange, control]);
  const label = options[value].label;
  return (
    <LockableBlock label={title} value={label} locked={locked} onToggleLock={toggle} disabled={disabled}>
      <SliderSelector
        min={0}
        max={options.length - 1}
        value={value}
        onChange={change}
        ariaLabel={ariaLabel}
        valueText={label}
        ticks={ticks}
        disabled={disabled}
      />
    </LockableBlock>
  );
}

const MemoHeight = memo(HeightControl);
const MemoBuild = memo(BuildControl);
const MemoSilhouette = memo(SilhouetteControl);
const MemoFeature = memo(FeatureControl);

interface BodyModifierProps {
  body: BodyValues;
  metrics: BodyMetrics;
  onChange: (patch: Partial<BodyValues>) => void;
  locked: ReadonlySet<BodyControl>;
  onToggleLock: (control: BodyControl) => void;
  disabled?: boolean;
}

/** The body controls: height, build, silhouette, bust and glutes, each lockable against reroll. */
export default memo(function BodyModifier({ body, metrics, onChange, locked, onToggleLock, disabled = false }: BodyModifierProps) {
  const shared = { disabled, onChange, onToggleLock };

  return (
    <Section icon={<PersonStanding size={12} />} title="Body" dimmed={disabled}>
      <div className="space-y-4">
        <MemoHeight {...shared} locked={locked.has("height")} heightIn={body.heightIn} band={metrics.heightBand.label} />

        <TwoUp>
          <MemoBuild
            {...shared}
            locked={locked.has("build")}
            mass={body.mass}
            muscle={body.muscle}
            label={metrics.build.label}
            musclePct={metrics.musclePct}
          />
          <MemoSilhouette
            {...shared}
            locked={locked.has("silhouette")}
            balance={body.balance}
            waist={body.waist}
            label={metrics.silhouette.label}
            shoulderHip={metrics.shoulderHip}
            waistHip={metrics.waistHip}
          />
        </TwoUp>

        <TwoUp>
          <MemoFeature
            {...shared}
            control="bust"
            title="Bust"
            options={BUST}
            ticks={BUST_TICKS}
            ariaLabel={ARIA.bust}
            value={body.bust}
            locked={locked.has("bust")}
          />
          <MemoFeature
            {...shared}
            control="glutes"
            title="Glutes"
            options={GLUTES}
            ticks={GLUTE_TICKS}
            ariaLabel={ARIA.glutes}
            value={body.glutes}
            locked={locked.has("glutes")}
          />
        </TwoUp>
      </div>
    </Section>
  );
});
