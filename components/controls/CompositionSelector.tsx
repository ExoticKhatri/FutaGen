import { Focus, Fullscreen, Layout, Scan, ZoomIn } from "lucide-react";
import { GENERATOR_CONFIG } from "@/lib/seed/config";

interface CompProps {
  activeId: string;
  setComp: (id: string) => void;
  disable?: boolean;
}

// Progression from widest framing (full body) to tightest (extreme closeup).
const COMPOSITION_ICONS: Record<string, typeof Fullscreen> = {
  full_body: Fullscreen,
  mid_shot: Scan,
  portrait: ZoomIn,
  close_up: Focus,
};

export default function CompositionSelector({ activeId, setComp, disable = false }: CompProps) {
  return (
    // md+: this sits beside the seed editor and must never make the row taller. The
    // outer box is sized by the row (i.e. by the seed editor) and the content is laid out
    // inside it absolutely, so the buttons take exactly the height that is left.
    <div className="md:relative md:h-full">
      <div className="space-y-3 md:absolute md:inset-0 md:flex md:flex-col md:space-y-0">
        {/* md+: header height and gap match SeedEditor's, so the grid lines up with the seed box edge to edge */}
        <div className="flex items-center justify-between px-1 md:mb-3 md:shrink-0">
          <div className="flex items-center gap-2 text-muted">
            <Layout size={12} className={disable ? "text-muted" : "text-accent"} />
            <span className="truncate text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/90">
              <span className="hidden xl:inline">View </span>Composition
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 md:grid md:min-h-0 md:flex-1 md:grid-cols-2 md:grid-rows-2 md:items-stretch">
          {GENERATOR_CONFIG.COMPOSITIONS.map((item) => {
            const isActive = activeId === item.id;
            const Icon = COMPOSITION_ICONS[item.id] ?? Layout;
            return (
              <button
                key={item.id}
                type="button"
                disabled={disable}
                onClick={() => setComp(item.id)}
                title={item.label}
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
                <Icon size={17} className="relative z-10" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
