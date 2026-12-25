import { ImageOff, Loader2 } from "lucide-react";
import { Empty } from "./parts";

export interface OutputImage {
  imageBase64: string;
  mimeType: string;
}

interface OutputTabProps {
  images: OutputImage[];
  isGeneratingPrompt: boolean;
  isGeneratingImage: boolean;
  /** Generation itself is triggered only from the Dock's Generate button — this tab is status + result only. */
  imageError: string | null;
}

export default function OutputTab({ images, isGeneratingPrompt, isGeneratingImage, imageError }: OutputTabProps) {
  const isGenerating = isGeneratingPrompt || isGeneratingImage;
  const statusLine = isGeneratingPrompt
    ? "Writing prompt"
    : isGeneratingImage
      ? "Generating image"
      : imageError
        ? "Failed — see Logs"
        : null;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {statusLine && (
        <div className="flex shrink-0 items-center gap-2 px-1 text-[9px] font-bold uppercase tracking-[0.2em] text-muted">
          {isGenerating && <Loader2 size={12} className="animate-spin text-accent" />}
          <span className={imageError && !isGenerating ? "text-danger/80" : ""}>{statusLine}</span>
        </div>
      )}

      {images.length > 0 ? (
        <div className={`grid min-h-0 flex-1 gap-3 ${images.length > 1 ? "auto-rows-fr grid-cols-2" : "grid-cols-1"}`}>
          {images.map((image, index) => (
            <div
              key={index}
              className="flex min-h-0 min-w-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface-raised/60"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`data:${image.mimeType};base64,${image.imageBase64}`}
                alt={`Generated character ${index + 1}`}
                className="h-auto max-h-full w-auto max-w-full object-contain"
              />
            </div>
          ))}
        </div>
      ) : (
        <Empty icon={<ImageOff size={18} />}>No image yet</Empty>
      )}
    </div>
  );
}
