"use client";

import { memo } from "react";
import { Palette } from "lucide-react";
import Dropdown, { type DropdownOption } from "@/components/ui/inputs/Dropdown";
import Section from "@/components/ui/layout/Section";
import { ENABLED_ART_STYLES, type ArtStyleId } from "@/lib/options/artStyles";

interface ArtStyleSelectorProps {
  value: ArtStyleId;
  onChange: (id: ArtStyleId) => void;
  disabled?: boolean;
}

const OPTIONS: DropdownOption<ArtStyleId>[] = ENABLED_ART_STYLES.map((s) => ({ value: s.id, label: s.label, hint: s.summary }));

/** The art style: the shared dropdown with each style described. */
export default memo(function ArtStyleSelector({ value, onChange, disabled = false }: ArtStyleSelectorProps) {
  return (
    <Section icon={<Palette size={12} />} title="Art Style" dimmed={disabled}>
      <Dropdown ariaLabel="Art style" value={value} options={OPTIONS} onChange={onChange} disabled={disabled} showHints />
    </Section>
  );
});
