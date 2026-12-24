"use client";

import type { HairValues, ResolvedHair } from "./model";
import { buildHairSection, summarizeHair } from "./prompt";
import { HairStrip } from "./visuals";

interface HairPreviewProps {
  hair: HairValues;
  resolved: ResolvedHair;
}

/** Live read-out: where the hair ends on her body, and the HAIR section the semi prompt would carry. */
export function HairPreview({ hair, resolved }: HairPreviewProps) {
  return (
    <aside className="space-y-4 lg:sticky lg:top-6">
      <section aria-labelledby="hair-strip-title" className="space-y-3 rounded-2xl border border-border bg-surface p-4">
        <div className="space-y-1">
          <h2 id="hair-strip-title" className="text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/90">
            Strand map
          </h2>
          <p className="font-mono text-[12px] leading-snug text-accent">{summarizeHair(hair, resolved)}</p>
        </div>
        <HairStrip hair={hair} resolved={resolved} />
      </section>

      <section aria-labelledby="hair-prompt-title" className="space-y-2 rounded-2xl border border-accent/20 bg-accent/5 p-4">
        <h2 id="hair-prompt-title" className="text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/90">
          Hair section of the semi prompt
        </h2>
        <pre className="max-h-[55dvh] overflow-y-auto whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-foreground/80">
          {buildHairSection(hair, resolved)}
        </pre>
      </section>
    </aside>
  );
}
