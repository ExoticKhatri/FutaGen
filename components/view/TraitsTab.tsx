import { Loader2, Sparkles } from "lucide-react";
import { TraitTitles } from "@/types/data";
import CopyButton from "./CopyButton";
import { useClipboard } from "./useClipboard";

interface TraitsTabProps {
  seed: string;
  compositionLabel: string;
  artStyleLabel: string;
  traitTitles: TraitTitles | null;
  semiPrompt: string;
  enhancedPrompt: string | null;
  isGeneratingPrompt: boolean;
  promptError: string | null;
  onGeneratePrompt: () => void;
  /** True while another generation step (e.g. image) is running — disables this tab's button too. */
  locked?: boolean;
}

export default function TraitsTab({
  seed,
  compositionLabel,
  artStyleLabel,
  traitTitles,
  semiPrompt,
  enhancedPrompt,
  isGeneratingPrompt,
  promptError,
  onGeneratePrompt,
  locked = false,
}: TraitsTabProps) {
  const hasTraits = traitTitles && Object.values(traitTitles).some(Boolean);
  const semiClipboard = useClipboard();
  const finalClipboard = useClipboard();

  return (
    <div className="flex-1 min-h-0 overflow-y-auto space-y-4 pr-0.5">
      {/* Seed + composition summary */}
      <div className="rounded-sm border border-border bg-surface-raised p-4 space-y-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-[9px] uppercase tracking-[0.2em] text-accent/60">Seed</span>
          <span className="text-[11px] text-foreground/80 font-mono break-all">{seed || "—"}</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-[9px] uppercase tracking-[0.2em] text-accent/60">Composition</span>
            <span className="text-[11px] text-foreground/80">{compositionLabel}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[9px] uppercase tracking-[0.2em] text-accent/60">Art Style</span>
            <span className="text-[11px] text-foreground/80">{artStyleLabel}</span>
          </div>
        </div>
      </div>

      {/* Selected traits */}
      <div className="rounded-sm border border-border bg-surface-raised p-4">
        <span className="text-[9px] uppercase tracking-[0.2em] text-accent/60 block mb-2.5">Selected Traits</span>
        {hasTraits ? (
          <ul className="space-y-2">
            {Object.entries(traitTitles ?? {}).map(([cat, value]) => {
              const display = Array.isArray(value) ? value.filter(Boolean).join(", ") : value;
              if (!display) return null;
              return (
                <li key={cat} className="flex flex-col gap-0.5">
                  <span className="text-[9px] uppercase tracking-[0.15em] text-muted">{cat}</span>
                  <span className="text-[11px] text-foreground/80">{display}</span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-[10px] text-muted">No traits selected yet.</p>
        )}
      </div>

      {/* Semi-generated prompt */}
      <div className="rounded-sm border border-border bg-surface-raised p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[9px] uppercase tracking-[0.2em] text-accent/60">Semi-Generated Prompt</span>
          <CopyButton text={semiPrompt} copied={semiClipboard.copied} onCopy={semiClipboard.copy} />
        </div>
        <pre className="whitespace-pre-wrap text-[11px] leading-relaxed text-foreground/80 font-mono">
          {semiPrompt}
        </pre>
      </div>

      <button
        type="button"
        onClick={onGeneratePrompt}
        disabled={locked || !semiPrompt.trim()}
        className="
          flex w-full items-center justify-center gap-2 rounded-lg border border-accent/30
          bg-accent/5 text-accent py-3 text-[10px] font-bold uppercase tracking-[0.2em]
          transition-all hover:bg-accent hover:text-accent-foreground
          disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-accent/5 disabled:hover:text-accent
        "
      >
        {isGeneratingPrompt ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
        {isGeneratingPrompt ? "Generating..." : "Generate Prompt"}
      </button>

      {promptError && (
        <p className="text-[10px] text-danger border border-danger/20 bg-danger/5 rounded-sm px-3 py-2">
          {promptError}
        </p>
      )}

      {/* Final prompt — compact 3-line preview */}
      <div className="rounded-sm border border-border bg-surface-raised p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted">Final Prompt</span>
          <CopyButton text={enhancedPrompt ?? ""} copied={finalClipboard.copied} onCopy={finalClipboard.copy} />
        </div>
        <textarea
          readOnly
          rows={3}
          value={enhancedPrompt ?? ""}
          placeholder="Hit “Generate Prompt” to turn your selections into a detailed, AI-enhanced prompt."
          className="w-full resize-none bg-transparent text-[11px] leading-relaxed text-foreground/80 font-mono outline-none placeholder:text-muted placeholder:font-sans"
        />
      </div>
    </div>
  );
}
