"use client";

import { Spline } from "lucide-react";
import { ColorLayer } from "./ColorLayer";
import type { HairControl, HairValues, ResolvedHair } from "./model";
import type { LayerProps } from "./parts";
import { ShapeLayer } from "./ShapeLayer";
import { StylingLayer } from "./StylingLayer";
import { UncannyLayer } from "./UncannyLayer";

interface HairPanelProps {
  hair: HairValues;
  resolved: ResolvedHair;
  onChange: (patch: Partial<HairValues>) => void;
  locked: ReadonlySet<HairControl>;
  onToggleLock: (control: HairControl) => void;
}

/** Four layers, top to bottom: shape → styling → color → uncanny. */
export default function HairPanel({ hair, resolved, onChange, locked, onToggleLock }: HairPanelProps) {
  const layer: LayerProps = {
    hair,
    resolved,
    onChange,
    lock: (control) => ({ locked: locked.has(control), onToggleLock: () => onToggleLock(control) }),
  };

  return (
    <section aria-labelledby="hair-panel-title" className="@container space-y-7">
      <div className="flex items-center gap-2 px-1">
        <Spline size={12} className="text-accent" />
        <h2 id="hair-panel-title" className="text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/90">
          Hair
        </h2>
      </div>
      <ShapeLayer {...layer} />
      <StylingLayer {...layer} />
      <ColorLayer {...layer} />
      <UncannyLayer {...layer} />
    </section>
  );
}
