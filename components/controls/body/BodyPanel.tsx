"use client";

import { Dices, PersonStanding } from "lucide-react";
import {
  BUILD_GRID,
  BUST,
  GLUTES,
  HEIGHT_IN,
  REFERENCE_HEIGHT_IN,
  SILHOUETTE_GRID,
  TYPICAL,
  feetInches,
  type BodyControl,
  type BodyMetrics,
  type BodyValues,
} from "@/lib/body/model";
import BodyFigure from "./BodyFigure";
import { ControlBlock, RangeTrack, Stats, XYPad, type Tick } from "./controls";

const HEIGHT_TICKS: readonly Tick[] = [4, 5, 6, 7, 8, 9].map((ft) => ({ value: ft * 12, label: `${ft}'` }));
const BUST_TICKS: readonly Tick[] = BUST.map((b, i) => ({ value: i, label: b.label }));
const GLUTE_TICKS: readonly Tick[] = GLUTES.map((g, i) => ({ value: i, label: g.label }));

interface BodyPanelProps {
  body: BodyValues;
  metrics: BodyMetrics;
  onChange: (patch: Partial<BodyValues>) => void;
  locked: ReadonlySet<BodyControl>;
  onToggleLock: (control: BodyControl) => void;
  /** Rerolls every unlocked body control and nothing else */
  onReroll: () => void;
  disabled?: boolean;
}

export default function BodyPanel({
  body,
  metrics,
  onChange,
  locked,
  onToggleLock,
  onReroll,
  disabled = false,
}: BodyPanelProps) {
  const block = (control: BodyControl) => ({
    locked: locked.has(control),
    onToggleLock: () => onToggleLock(control),
    disabled,
  });
  const heightText = `${feetInches(body.heightIn)} · ${metrics.heightBand.label}`;

  return (
    <section aria-labelledby="body-panel-title" className="@container space-y-4">
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <PersonStanding size={12} className={disabled ? "text-muted" : "text-accent"} />
          <h2 id="body-panel-title" className="text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/90">
            Body
          </h2>
        </div>
        <button
          type="button"
          onClick={onReroll}
          disabled={disabled}
          title="Reroll every unlocked body control"
          className="flex items-center gap-1.5 rounded-lg border border-accent/30 bg-accent/5 px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-accent transition-colors hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-accent/5 disabled:hover:text-accent"
        >
          <Dices size={12} />
          Reroll
        </button>
      </div>

      <div className="grid gap-4 @2xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] @2xl:items-start">
        <div className="space-y-2 rounded-xl border border-border bg-surface p-3 @2xl:sticky @2xl:top-0">
          <BodyFigure body={body} metrics={metrics} />
        </div>

        <div className="space-y-4">
          <ControlBlock label="Height" value={heightText} {...block("height")}>
            <RangeTrack
              min={HEIGHT_IN.min}
              max={HEIGHT_IN.max}
              value={body.heightIn}
              onChange={(heightIn) => onChange({ heightIn })}
              ariaLabel="Height"
              valueText={heightText}
              ticks={HEIGHT_TICKS}
              disabled={disabled}
            />
          </ControlBlock>

          <ControlBlock label="Build" value={metrics.build.label} {...block("build")}>
            <XYPad
              grid={BUILD_GRID}
              x={body.mass}
              y={body.muscle}
              typical={{ x: TYPICAL.mass, y: TYPICAL.muscle }}
              onChange={(mass, muscle) => onChange({ mass, muscle })}
              xAxis={["Light", "Heavy"]}
              yAxis={["More fat", "More muscle"]}
              ariaLabel="Build: left and right for mass, up and down for muscle versus fat"
              valueText={`${metrics.build.label}, ${metrics.musclePct} percent muscle`}
              disabled={disabled}
            />
            <Stats
              items={[
                [`bmi @ ${feetInches(REFERENCE_HEIGHT_IN)}`, metrics.bmiAtReference.toFixed(1)],
                ["muscle : fat", `${metrics.musclePct} : ${100 - metrics.musclePct}`],
              ]}
            />
          </ControlBlock>

          <ControlBlock label="Silhouette" value={metrics.silhouette.label} {...block("silhouette")}>
            <XYPad
              grid={SILHOUETTE_GRID}
              x={body.balance}
              y={body.waist}
              typical={{ x: TYPICAL.balance, y: TYPICAL.waist }}
              onChange={(balance, waist) => onChange({ balance, waist })}
              xAxis={["Broad shoulders", "Wide hips"]}
              yAxis={["Full waist", "Cinched waist"]}
              ariaLabel="Silhouette: left and right for shoulders versus hips, up and down for waist"
              valueText={`${metrics.silhouette.label}, shoulder to hip ${metrics.shoulderHip.toFixed(2)}, waist to hip ${metrics.waistHip.toFixed(2)}`}
              disabled={disabled}
            />
            <Stats
              items={[
                ["shoulder : hip", metrics.shoulderHip.toFixed(2)],
                ["waist : hip", metrics.waistHip.toFixed(2)],
              ]}
            />
          </ControlBlock>

          <ControlBlock label="Bust" value={BUST[body.bust].label} {...block("bust")}>
            <RangeTrack
              min={0}
              max={BUST.length - 1}
              value={body.bust}
              onChange={(bust) => onChange({ bust })}
              ariaLabel="Bust, relative to frame"
              valueText={BUST[body.bust].label}
              ticks={BUST_TICKS}
              disabled={disabled}
            />
          </ControlBlock>

          <ControlBlock label="Glutes" value={GLUTES[body.glutes].label} {...block("glutes")}>
            <RangeTrack
              min={0}
              max={GLUTES.length - 1}
              value={body.glutes}
              onChange={(glutes) => onChange({ glutes })}
              ariaLabel="Glutes, relative to frame"
              valueText={GLUTES[body.glutes].label}
              ticks={GLUTE_TICKS}
              disabled={disabled}
            />
          </ControlBlock>
        </div>
      </div>
    </section>
  );
}
