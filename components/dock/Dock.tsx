import { Dices, Image as ImageIcon, Library, ListChecks, Loader2, Settings, Wand2 } from "lucide-react";
import type { ViewTab } from "@/components/view/ViewPanel";

interface DockProps {
  onReroll: () => void;
  onOpenSettings: () => void;
  onGenerate: () => void;
  isGenerating: boolean;
  /** True when every runnable phase of the flow is blocked, so Generate would do nothing. */
  nothingToRun: boolean;
  activeTab: ViewTab;
  onTabChange: (tab: ViewTab) => void;
}

const TABS: { id: ViewTab; label: string; icon: typeof ImageIcon }[] = [
  { id: "output", label: "Output", icon: ImageIcon },
  { id: "logs", label: "Logs", icon: ListChecks },
  { id: "library", label: "Library", icon: Library },
];

const ICON_BUTTON =
  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent/60 sm:h-10 sm:w-10";
const DIVIDER = "mx-0.5 h-4 w-px shrink-0 bg-border/70 sm:mx-1 sm:h-5";

export function Dock({ onReroll, onOpenSettings, onGenerate, isGenerating, nothingToRun, activeTab, onTabChange }: DockProps) {
  return (
    <nav className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-2 md:static md:z-auto md:mt-4 md:px-0">
      <div className="flex items-center gap-0.5 rounded-full border border-border/80 bg-surface-raised px-1.5 py-1.5 shadow-md shadow-black/40 sm:gap-1 sm:px-2 sm:py-1.5">
        <button
          type="button"
          onClick={onReroll}
          disabled={isGenerating}
          title={isGenerating ? "Locked" : "Reroll seed"}
          className={`${ICON_BUTTON} text-muted hover:bg-accent/5 hover:text-accent disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-muted`}
        >
          <Dices size={16} />
        </button>

        <div className={DIVIDER} />

        {TABS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              title={label}
              aria-label={label}
              aria-pressed={isActive}
              className={`${ICON_BUTTON} ${
                isActive ? "bg-accent/15 text-accent" : "text-muted hover:bg-accent/5 hover:text-accent"
              }`}
            >
              <Icon size={16} />
            </button>
          );
        })}

        <div className={DIVIDER} />

        <button
          type="button"
          onClick={onGenerate}
          disabled={isGenerating || nothingToRun}
          title={nothingToRun ? "Every phase is blocked — enable one in Logs → Flow" : "Run the flow"}
          className="
            flex h-9 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[10px] font-bold uppercase tracking-[0.2em]
            text-accent border border-accent/30 bg-accent/5 transition-all
            hover:bg-accent hover:text-accent-foreground
            disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-accent/5 disabled:hover:text-accent
            focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent/60
            sm:h-10 sm:px-3
          "
        >
          {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
          <span className="hidden sm:inline">{isGenerating ? "Running" : "Generate"}</span>
        </button>

        <div className={DIVIDER} />

        <button
          type="button"
          onClick={onOpenSettings}
          disabled={isGenerating}
          title="Settings"
          className={`${ICON_BUTTON} text-muted hover:bg-accent/5 hover:text-accent disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-muted`}
        >
          <Settings size={16} />
        </button>
      </div>
    </nav>
  );
}
