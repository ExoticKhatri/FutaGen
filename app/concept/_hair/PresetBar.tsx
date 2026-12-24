"use client";

import type { HairValues } from "./model";
import { PRESETS, sameHair } from "./presets";

interface PresetBarProps {
  hair: HairValues;
  onPick: (values: HairValues) => void;
}

export function PresetBar({ hair, onPick }: PresetBarProps) {
  return (
    <section aria-labelledby="hair-presets-title" className="space-y-2">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-1">
        <h2 id="hair-presets-title" className="text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/90">
          Presets
        </h2>
        <span className="text-[10px] text-muted">
          Each one is only control settings. &ldquo;was&rdquo; names the current hair title it rebuilds.
        </span>
      </div>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-8">
        {PRESETS.map((preset) => {
          const active = sameHair(preset.values, hair);
          return (
            <button
              key={preset.label}
              type="button"
              aria-pressed={active}
              onClick={() => onPick(preset.values)}
              className={`flex min-w-0 flex-col items-start gap-0.5 rounded-lg border px-2.5 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
                active
                  ? "border-accent/50 bg-accent/10 text-accent shadow-[0_0_12px_var(--accent-glow)]"
                  : "border-border bg-surface-raised/60 text-foreground/85 hover:border-accent/30 hover:text-accent"
              }`}
            >
              <span className="w-full truncate text-[11px] font-semibold">{preset.label}</span>
              <span className="w-full truncate text-[9px] text-muted">
                {preset.was ? `was “${preset.was}”` : "new look"}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
