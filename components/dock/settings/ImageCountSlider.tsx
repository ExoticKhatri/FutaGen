import { Images } from "lucide-react";
import SliderSelector, { type Tick } from "@/components/ui/inputs/SliderSelector";
import { MAX_IMAGE_COUNT, MIN_IMAGE_COUNT } from "@/lib/settings/appSettings";
import { CAPS_LABEL } from "@/utils/labels";

const TICKS: readonly Tick[] = Array.from({ length: MAX_IMAGE_COUNT - MIN_IMAGE_COUNT + 1 }, (_, i) => ({
  value: MIN_IMAGE_COUNT + i,
  label: String(MIN_IMAGE_COUNT + i),
}));

export default function ImageCountSlider({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className={`flex shrink-0 items-center gap-2 whitespace-nowrap pl-1 ${CAPS_LABEL} text-muted`}>
          <Images size={12} />
          Number of images
        </div>
        <span className="pr-1 font-mono text-[11px] text-foreground/90">{value}</span>
      </div>
      <SliderSelector
        min={MIN_IMAGE_COUNT}
        max={MAX_IMAGE_COUNT}
        value={value}
        onChange={onChange}
        ariaLabel="Number of images"
        valueText={String(value)}
        ticks={TICKS}
      />
    </div>
  );
}
