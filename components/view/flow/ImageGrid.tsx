import Note from "@/components/ui/display/Note";
import { shortfallText } from "@/lib/flow/status";
import type { OutputImage, Shortfall } from "@/types/output";

interface ImageGridProps {
  images: OutputImage[];
  shortfall: Shortfall | null;
  /** These are left from before the latest run. */
  earlier: boolean;
  onOpen: (index: number) => void;
}

/** The latest images as thumbnails. */
export default function ImageGrid({ images, shortfall, earlier, onOpen }: ImageGridProps) {
  const missing = shortfallText(shortfall, images.length);
  return (
    <div className="space-y-2">
      {earlier && <Note>From an earlier run:</Note>}
      <div className="flex flex-wrap gap-2 px-1">
        {images.map((image, index) => (
          <button
            key={index}
            type="button"
            onClick={() => onOpen(index)}
            data-image={index}
            aria-label={`Open generated image ${index + 1}`}
            className="overflow-hidden rounded-md border border-border outline-none transition-colors hover:border-accent/40 focus-visible:border-accent"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.src} alt={`Generated image ${index + 1}`} className="h-20 w-auto object-cover" />
          </button>
        ))}
      </div>
      {missing && <Note danger>{missing}</Note>}
    </div>
  );
}
