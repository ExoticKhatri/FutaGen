import { AlertTriangle } from "lucide-react";
import { TraitTitles } from "@/types/data";
import type { BodyValues } from "@/lib/body/model";
import { describeBody } from "@/lib/body/prompt";
import { LogEntry } from "@/types/logs";
import CopyButton from "./CopyButton";
import { useClipboard } from "./useClipboard";

interface LogsTabProps {
  seed: string;
  compositionLabel: string;
  artStyleLabel: string;
  ratioLabel: string;
  traitTitles: TraitTitles | null;
  body: BodyValues;
  logs: LogEntry[];
}

export default function LogsTab({
  seed,
  compositionLabel,
  artStyleLabel,
  ratioLabel,
  traitTitles,
  body,
  logs,
}: LogsTabProps) {
  const hasTraits = traitTitles && Object.values(traitTitles).some(Boolean);
  const promptClipboard = useClipboard();

  // Most recent failure that still carries a prompt to copy.
  const lastFailureWithPrompt = [...logs].reverse().find((l) => l.level === "error" && l.prompt);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto space-y-4 pr-0.5">
      {/* Current selection summary */}
      <div className="rounded-sm border border-border bg-surface-raised p-4 space-y-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-[9px] uppercase tracking-[0.2em] text-accent/60">Seed</span>
          <span className="text-[11px] text-foreground/80 font-mono break-all">{seed || "—"}</span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-[9px] uppercase tracking-[0.2em] text-accent/60">Composition</span>
            <span className="text-[11px] text-foreground/80">{compositionLabel}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[9px] uppercase tracking-[0.2em] text-accent/60">Art Style</span>
            <span className="text-[11px] text-foreground/80">{artStyleLabel}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[9px] uppercase tracking-[0.2em] text-accent/60">Ratio</span>
            <span className="text-[11px] text-foreground/80">{ratioLabel}</span>
          </div>
        </div>
      </div>

      {/* Selected traits */}
      <div className="rounded-sm border border-border bg-surface-raised p-4">
        <span className="text-[9px] uppercase tracking-[0.2em] text-accent/60 block mb-2.5">Selected Traits</span>
        <ul className="space-y-2">
          {describeBody(body).map(([label, value]) => (
            <li key={label} className="flex flex-col gap-0.5">
              <span className="text-[9px] uppercase tracking-[0.15em] text-muted">Body · {label}</span>
              <span className="text-[11px] text-foreground/80">{value}</span>
            </li>
          ))}
        </ul>
        {hasTraits ? (
          <ul className="mt-2 space-y-2">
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

      {/* Failed-generation prompt — copyable so the user can retry it elsewhere */}
      {lastFailureWithPrompt && (
        <div className="rounded-sm border border-danger/20 bg-danger/5 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.2em] text-danger/80">
              <AlertTriangle size={11} />
              Failed Prompt
            </span>
            <CopyButton
              text={lastFailureWithPrompt.prompt ?? ""}
              copied={promptClipboard.copied}
              onCopy={promptClipboard.copy}
            />
          </div>
          <pre className="whitespace-pre-wrap text-[11px] leading-relaxed text-foreground/80 font-mono">
            {lastFailureWithPrompt.prompt}
          </pre>
        </div>
      )}

      {/* Logs feed */}
      <div className="rounded-sm border border-border bg-surface-raised p-4">
        <span className="text-[9px] uppercase tracking-[0.2em] text-accent/60 block mb-2.5">Logs</span>
        {logs.length > 0 ? (
          <ul className="space-y-1.5">
            {[...logs].reverse().map((log) => (
              <li
                key={log.id}
                className={`flex items-baseline gap-2 text-[11px] font-mono ${
                  log.level === "error" ? "text-danger/80" : "text-foreground/70"
                }`}
              >
                <span className="shrink-0 text-[9px] text-muted">
                  {new Date(log.timestamp).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                  })}
                </span>
                <span>{log.message}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[10px] text-muted">No activity yet.</p>
        )}
      </div>
    </div>
  );
}
