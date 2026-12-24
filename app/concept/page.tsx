"use client";

/**
 * Hair modifier concept: the controls, a strand map, and the HAIR section
 * of the semi prompt they would produce. Not wired to the seed or the
 * generator; locks only show which controls would survive a reroll.
 */

import { useState } from "react";
import { Explainer } from "./_hair/Explainer";
import HairPanel from "./_hair/HairPanel";
import { HairPreview } from "./_hair/HairPreview";
import { DEFAULT_HAIR, resolveHair, type HairControl, type HairValues } from "./_hair/model";
import { PresetBar } from "./_hair/PresetBar";

export default function HairConceptPage() {
  const [hair, setHair] = useState<HairValues>(DEFAULT_HAIR);
  const [locked, setLocked] = useState<ReadonlySet<HairControl>>(new Set());
  const resolved = resolveHair(hair);

  const toggleLock = (control: HairControl) =>
    setLocked((prev) => {
      const next = new Set(prev);
      if (next.has(control)) {
        next.delete(control);
      } else {
        next.add(control);
      }
      return next;
    });

  return (
    <div className="min-h-dvh bg-background p-4 text-foreground md:p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="space-y-2 px-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-accent">Concept · not wired to the generator</p>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Hair modifier</h1>
          <p className="max-w-3xl text-sm leading-relaxed text-muted">
            Thirteen controls in four layers replace the single hair title. Shape sets the mass, styling sets how it is worn, color paints
            it, and the uncanny layer decides what the strands are made of. Any combination is valid: only length can switch a control
            off.
          </p>
        </header>

        <PresetBar hair={hair} onPick={setHair} />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
          <HairPanel
            hair={hair}
            resolved={resolved}
            onChange={(patch) => setHair((prev) => ({ ...prev, ...patch }))}
            locked={locked}
            onToggleLock={toggleLock}
          />
          <HairPreview hair={hair} resolved={resolved} />
        </div>

        <Explainer />
      </div>
    </div>
  );
}
