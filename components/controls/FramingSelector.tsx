import { memo } from "react";
import { Crop } from "lucide-react";
import { FRAMINGS, type FramingId } from "@/lib/options/framing";
import { ChoiceButton, ChoiceGroup } from "./ChoiceGroup";

interface FramingSelectorProps {
  value: FramingId;
  onChange: (id: FramingId) => void;
  disabled?: boolean;
}

/** How much of the character the picture shows: full body down to an extreme close-up. */
export default memo(function FramingSelector({ value, onChange, disabled = false }: FramingSelectorProps) {
  return (
    <ChoiceGroup icon={<Crop size={12} />} title="Framing" disabled={disabled}>
      {FRAMINGS.map((framing) => (
        <ChoiceButton
          key={framing.id}
          value={framing.id}
          active={value === framing.id}
          disabled={disabled}
          label={framing.label}
          onSelect={onChange as (id: string) => void}
        >
          <span className="text-[11px] font-semibold">{framing.short}</span>
        </ChoiceButton>
      ))}
    </ChoiceGroup>
  );
});
