import { ImageOff, Loader2 } from "lucide-react";

export interface OutputImage {
  imageBase64: string;
  mimeType: string;
}

interface OutputTabProps {
  images: OutputImage[];
  isGeneratingPrompt: boolean;
  isGeneratingImage: boolean;
  /** Generation itself is triggered only from the Dock's Generate button now — this tab is status + result only. */
  imageError: string | null;
}

export default function OutputTab({ images, isGeneratingPrompt, isGeneratingImage, imageError }: OutputTabProps) {
  const isGenerating = isGeneratingPrompt || isGeneratingImage;
  const statusLine = isGeneratingPrompt
    ? "Generating prompt..."
    : isGeneratingImage
      ? "Generating image..."
      : imageError
        ? "Image generation failed — see Logs"
        : null;

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-3">
      {statusLine && (
        <div className="shrink-0 flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-muted">
          {isGenerating && <Loader2 size={12} className="animate-spin text-accent" />}
          <span className={imageError && !isGenerating ? "text-danger/80" : ""}>{statusLine}</span>
        </div>
      )}

      {images.length > 0 ? (
        <div
          className={`flex-1 min-h-0 grid gap-3 ${images.length > 1 ? "grid-cols-2 auto-rows-fr" : "grid-cols-1"}`}
        >
          {images.map((image, index) => (
            <div
              key={index}
              className="min-h-0 min-w-0 flex items-center justify-center overflow-hidden rounded-sm border border-border bg-surface-raised"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`data:${image.mimeType};base64,${image.imageBase64}`}
                alt={`Generated character ${index + 1}`}
                className="max-h-full max-w-full w-auto h-auto object-contain"
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex items-center justify-center rounded-sm border border-dashed border-border bg-surface-raised overflow-hidden">
          <div className="flex flex-col items-center gap-2 text-muted">
            <ImageOff size={20} />
            <span className="text-[10px] uppercase tracking-[0.15em]">No image generated yet</span>
          </div>
        </div>
      )}
    </div>
  );
}
