import { RectangleHorizontal } from "lucide-react";
import { ASPECT_RATIOS } from "@/lib/image/aspectRatio";

interface RatioSelectorProps {
  activeId: string;
  setRatio: (id: string) => void;
  disable?: boolean;
}

export default function RatioSelector({ activeId, setRatio, disable = false }: RatioSelectorProps) {
  return (
    // md+: sits beside the seed editor and composition, sized by the row (the seed editor
    // sets its height) with the content laid out inside it, exactly like CompositionSelector.
    <div className="md:relative md:h-full">
      <div className="space-y-3 md:absolute md:inset-0 md:flex md:flex-col md:space-y-0">
        <div className="flex items-center justify-between px-1 md:mb-3 md:shrink-0">
          <div className="flex items-center gap-2 text-muted">
            <RectangleHorizontal size={12} className={disable ? "text-muted" : "text-accent"} />
            <span className="truncate text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/90">
              <span className="hidden xl:inline">Aspect </span>Ratio
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 md:grid md:min-h-0 md:flex-1 md:grid-cols-2 md:grid-rows-2 md:items-stretch">
          {ASPECT_RATIOS.map((ratio) => {
            const isActive = activeId === ratio.id;
            return (
              <button
                key={ratio.id}
                type="button"
                disabled={disable}
                onClick={() => setRatio(ratio.id)}
                title={ratio.label}
                className={`
                  relative flex-1 py-2.5 md:py-0 rounded-lg border transition-all duration-300
                  flex items-center justify-center overflow-hidden
                  ${isActive
                    ? "bg-accent/5 border-accent/40 text-accent shadow-[0_0_15px_var(--accent-glow)]"
                    : "bg-surface-raised border-border text-muted hover:border-foreground/20 hover:bg-surface-raised"
                  }
                  disabled:opacity-20 disabled:cursor-not-allowed
                `}
              >
                {isActive && (
                  <div className="absolute inset-0 bg-linear-to-br from-accent/10 to-transparent pointer-events-none" />
                )}
                <span className="relative z-10 text-[11px] font-mono font-bold tracking-wide">{ratio.id}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
