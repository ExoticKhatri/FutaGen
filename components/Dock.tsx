import { Dices, Loader2, Lock, LockOpen, Settings, Wand2 } from "lucide-react";

interface DockProps {
  onReroll: () => void;
  onOpenSettings: () => void;
  onGenerate: () => void;
  isGenerating: boolean;
  previewLocked: boolean;
  onTogglePreviewLock: () => void;
}

export function Dock({
  onReroll,
  onOpenSettings,
  onGenerate,
  isGenerating,
  previewLocked,
  onTogglePreviewLock,
}: DockProps) {
  const locked = isGenerating || previewLocked;

  return (
    <nav className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 md:static md:z-auto md:mt-4 md:px-0">
      <div className="flex items-center gap-1 rounded-full border border-border bg-surface-raised px-2 py-2 shadow-lg">
        <button
          type="button"
          onClick={onReroll}
          disabled={locked}
          title={locked ? "Locked" : "Reroll seed"}
          className="flex h-10 w-10 items-center justify-center rounded-full text-foreground/70 transition-colors hover:bg-surface hover:text-accent disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-foreground/70"
        >
          <Dices size={18} />
        </button>

        <div className="mx-1 h-6 w-px bg-border" />

        <button
          type="button"
          onClick={onGenerate}
          disabled={locked}
          title="Generate prompt + image"
          className="
            flex h-10 items-center gap-2 rounded-full px-4 text-[10px] font-bold uppercase tracking-[0.15em]
            text-accent border border-accent/30 bg-accent/5 transition-all
            hover:bg-accent hover:text-accent-foreground
            disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-accent/5 disabled:hover:text-accent
          "
        >
          {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
          <span className="hidden sm:inline">{isGenerating ? "Generating..." : "Generate"}</span>
        </button>

        <div className="mx-1 h-6 w-px bg-border" />

        <button
          type="button"
          onClick={onOpenSettings}
          disabled={locked}
          title="Settings"
          className="flex h-10 w-10 items-center justify-center rounded-full text-foreground/70 transition-colors hover:bg-surface hover:text-accent disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-foreground/70"
        >
          <Settings size={18} />
        </button>

        <div className="mx-1 h-6 w-px bg-border" />

        <button
          type="button"
          onClick={onTogglePreviewLock}
          title={previewLocked ? "Unlock (preview)" : "Disable everything (preview)"}
          className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
            previewLocked
              ? "text-danger bg-danger/10 hover:bg-danger/20"
              : "text-foreground/70 hover:bg-surface hover:text-accent"
          }`}
        >
          {previewLocked ? <LockOpen size={18} /> : <Lock size={18} />}
        </button>
      </div>
    </nav>
  );
}
