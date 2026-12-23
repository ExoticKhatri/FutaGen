import { ImageOff, Loader2, Sparkles } from "lucide-react";

export interface OutputImage {
  imageBase64: string;
  mimeType: string;
}

interface OutputTabProps {
  images: OutputImage[];
  isGenerating: boolean;
  error: string | null;
  canGenerate: boolean;
  onGenerate: () => void;
  /** True while another generation step (e.g. prompt) is running — disables this tab's button too. */
  locked?: boolean;
}

export default function OutputTab({ images, isGenerating, error, canGenerate, onGenerate, locked = false }: OutputTabProps) {
  return (
    <div className="flex-1 min-h-0 flex flex-col gap-3">
      <button
        type="button"
        onClick={onGenerate}
        disabled={locked || !canGenerate}
        className="
          shrink-0 flex items-center justify-center gap-2 rounded-lg border border-accent/30
          bg-accent/5 text-accent py-3 text-[10px] font-bold uppercase tracking-[0.2em]
          transition-all hover:bg-accent hover:text-accent-foreground
          disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-accent/5 disabled:hover:text-accent
        "
      >
        {isGenerating ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
        {isGenerating ? "Generating Image..." : "Generate Image"}
      </button>

      {error && (
        <p className="shrink-0 text-[10px] text-danger border border-danger/20 bg-danger/5 rounded-sm px-3 py-2">
          {error}
        </p>
      )}

      {images.length > 0 ? (
        <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar">
          <div className={`grid gap-3 ${images.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
            {images.map((image, index) => (
              <div
                key={index}
                className="aspect-[2/3] overflow-hidden rounded-sm border border-border bg-surface-raised"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`data:${image.mimeType};base64,${image.imageBase64}`}
                  alt={`Generated character ${index + 1}`}
                  className="h-full w-full object-contain"
                />
              </div>
            ))}
          </div>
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
