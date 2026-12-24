"use client";

import { Palette } from "lucide-react";
import { ControlBlock } from "@/components/controls/body/controls";
import { ALL_COLORS, PATTERNS, colorShort, type PatternKey } from "./color";
import { CONTROL_LABELS, shows } from "./model";
import { ChipGrid, GateNote, Hint, LayerSection, SwatchPicker, type LayerProps } from "./parts";
import { LENGTHS } from "./shape";
import { byKey } from "./styling";

export function ColorLayer({ hair, resolved, onChange, lock }: LayerProps) {
  const base = byKey(ALL_COLORS, hair.color);
  const second = byKey(ALL_COLORS, hair.second);
  const pattern = byKey(PATTERNS, hair.pattern);
  const colorOn = shows("color", hair.length);
  const patternOn = shows("pattern", hair.length);
  const patternFits = resolved.pattern.key === pattern.key;

  return (
    <LayerSection icon={Palette} title="Color" note="what paints it, ordinary hair or not">
      <div className="grid gap-4 @lg:grid-cols-2">
        <ControlBlock label={CONTROL_LABELS.color} value={base.label} {...lock("color")}>
          <SwatchPicker value={hair.color} onPick={(value) => onChange({ color: value })} disabled={!colorOn} />
          {colorOn ? <Hint>{colorShort(base)}</Hint> : <GateNote control="color" />}
        </ControlBlock>

        <ControlBlock label={CONTROL_LABELS.pattern} value={pattern.label} {...lock("pattern")}>
          <ChipGrid<PatternKey>
            chips={PATTERNS.map((p) => ({
              key: p.key,
              label: p.label,
              note: p.coverage > 0 ? `${p.coverage}%` : undefined,
              disabled: hair.length < p.minLength,
            }))}
            isActive={(k) => k === hair.pattern}
            onPick={(value) => onChange({ pattern: value })}
            ariaLabel="Color pattern"
            className="grid-cols-4"
            disabled={!patternOn}
          />
          {pattern.key !== "solid" && (
            <div className="space-y-2 border-t border-border/60 pt-3">
              <div className="flex items-baseline justify-between px-1">
                <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted">Second color</span>
                <span className="font-mono text-[11px] text-foreground/90">{second.label}</span>
              </div>
              <SwatchPicker value={hair.second} onPick={(value) => onChange({ second: value })} disabled={!patternOn} />
            </div>
          )}
          {!patternOn ? (
            <GateNote control="pattern" />
          ) : patternFits ? (
            <Hint>{pattern.where}</Hint>
          ) : (
            <Hint>
              {pattern.label} needs {LENGTHS[pattern.minLength].label.toLowerCase()} length; solid for now.
            </Hint>
          )}
        </ControlBlock>
      </div>
    </LayerSection>
  );
}
