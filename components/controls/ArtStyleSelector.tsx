"use client";

import { Palette } from "lucide-react";
import { ART_STYLES } from "@/lib/artStyles";
import TraitDropdown, { DropdownOption } from "./TraitDropdown";

interface ArtStyleSelectorProps {
  value: string;
  onChange: (id: string) => void;
  disable?: boolean;
}

const STYLE_OPTIONS: DropdownOption[] = ART_STYLES.filter((s) => s.enabled).map((s) => ({
  value: s.id,
  label: s.label.toUpperCase(),
}));

export default function ArtStyleSelector({ value, onChange, disable = false }: ArtStyleSelectorProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 px-1 text-muted">
        <Palette size={12} className={disable ? "text-muted" : "text-accent"} />
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/90">Art Style</span>
      </div>

      <TraitDropdown
        value={value}
        options={STYLE_OPTIONS.length ? STYLE_OPTIONS : [{ value: "", label: "— NO STYLES ENABLED —" }]}
        onChange={onChange}
        disabled={disable}
        accent
      />
    </div>
  );
}
