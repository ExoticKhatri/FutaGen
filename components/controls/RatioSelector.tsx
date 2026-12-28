import { memo } from "react";
import { RectangleHorizontal } from "lucide-react";
import { ASPECT_RATIOS, type AspectRatioId } from "@/lib/options/aspectRatio";
import { ChoiceButton, ChoiceGroup } from "./ChoiceGroup";

interface RatioSelectorProps {
  value: AspectRatioId;
  onChange: (id: AspectRatioId) => void;
  disabled?: boolean;
}

/**
 * The shape of the canvas. Buttons show the ratio itself (not a name like "Square"): it is exact, and still
 * reads right if more ratios are added. The name is the tooltip. What is in the picture is the framing's job.
 */
export default memo(function RatioSelector({ value, onChange, disabled = false }: RatioSelectorProps) {

  
  return (
    <ChoiceGroup
      icon={<RectangleHorizontal size={12} />}
      title={
        <>
          <span className="hidden xl:inline">Aspect </span>Ratio
        </>
      }
      disabled={disabled}
    >
      {ASPECT_RATIOS.map((ratio) => (
        <ChoiceButton key={ratio.id} value={ratio.id} active={value === ratio.id} disabled={disabled} label={ratio.label} onSelect={onChange as (id: string) => void}>
          <span className="font-mono text-[10px] font-bold tracking-wide">{ratio.id}</span>
        </ChoiceButton>
      ))}
    </ChoiceGroup>
  );
});
