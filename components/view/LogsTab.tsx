"use client";

import { useState, type ReactNode } from "react";
import { AlertTriangle, ArrowRight, Check, ChevronDown, Eraser, FileText, ScrollText, SlidersHorizontal } from "lucide-react";
import type { BodyValues } from "@/lib/body/model";
import { describeBody } from "@/lib/body/prompt";
import { traitRows } from "@/lib/library/rows";
import { TraitTitles } from "@/types/data";
import { LogEntry } from "@/types/logs";
import { useClipboard } from "../../utils/useClipboard";
import CopyButton from "./CopyButton";
import { Block, EdgeFades, FADE_PADDING, ICON_BUTTON, ICON_GHOST, IconPill, Rows, SectionTitle, type IconOption } from "./parts";
import PromptBlock from "./PromptBlock";

type LogsView = "log" | "selection" | "prompt";

interface ViewDef {
  id: LogsView;
  title: string;
  label: string;
  icon: ReactNode;
}

const VIEWS: readonly ViewDef[] = [
  { id: "log", title: "Log", label: "Log", icon: <ScrollText size={12} /> },
  { id: "selection", title: "Selection", label: "Selected features", icon: <SlidersHorizontal size={12} /> },
  { id: "prompt", title: "Prompts", label: "Prompts", icon: <FileText size={12} /> },
];

interface LogsTabProps {
  seed: string;
  compositionLabel: string;
  artStyleLabel: string;
  ratioLabel: string;
  traitTitles: TraitTitles | null;
  body: BodyValues;
  /** The prompt built from the current selection, before AI enhancement. */
  semiPrompt: string;
  /** The enhanced prompt of the latest generation. */
  generatedPrompt: string | null;
  onClearLogs: () => void;
  /** Puts a seed from the log back into the seed editor. */
  onUseSeed: (seed: string) => void;
  /** False while a generation is running — the editor is locked then. */
  canUseSeed: boolean;
  logs: LogEntry[];
}

const formatTime = (timestamp: number) =>
  new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

interface LogViewProps {
  logs: LogEntry[];
  currentSeed: string;
  onUseSeed: (seed: string) => void;
  canUseSeed: boolean;
}

/** A seed that became current: the seed itself, and an arrow that loads it back into the editor. */
function SeedRow({ log, isCurrent, canUse, onUse }: { log: LogEntry; isCurrent: boolean; canUse: boolean; onUse: (seed: string) => void }) {
  const seed = log.seed ?? "";
  return (
    <li className="flex items-center gap-2 font-mono text-[11px]">
      <span className="shrink-0 text-[9px] text-muted">{formatTime(log.timestamp)}</span>
      <span className={`min-w-0 flex-1 break-all ${isCurrent ? "text-accent" : "text-foreground/80"}`}>{seed}</span>
      {isCurrent ? (
        <span title="Current seed" aria-label="Current seed" className="flex h-6 w-6 shrink-0 items-center justify-center text-accent">
          <Check size={13} />
        </span>
      ) : (
        <button
          type="button"
          onClick={() => onUse(seed)}
          disabled={!canUse}
          title="Use this seed"
          aria-label="Use this seed"
          className={ICON_GHOST}
        >
          <ArrowRight size={13} />
        </button>
      )}
    </li>
  );
}

function LogView({ logs, currentSeed, onUseSeed, canUseSeed }: LogViewProps) {
  const promptClipboard = useClipboard();
  // Most recent failure that still carries a prompt to copy.
  const failure = [...logs].reverse().find((l) => l.level === "error" && l.prompt);

  return (
    <>
      {failure?.prompt && (
        <Block
          label="Failed prompt"
          tone="danger"
          action={<CopyButton text={failure.prompt} copied={promptClipboard.copied} onCopy={promptClipboard.copy} />}
        >
          <pre className="whitespace-pre-wrap px-1 font-mono text-[11px] leading-relaxed text-foreground/80">{failure.prompt}</pre>
        </Block>
      )}
      <ul className="max-w-2xl space-y-2 px-1 xl:space-y-3 xl:px-2">
        {[...logs].reverse().map((log) =>
          log.seed !== undefined ? (
            <SeedRow key={log.id} log={log} isCurrent={log.seed === currentSeed} canUse={canUseSeed} onUse={onUseSeed} />
          ) : (
            <li
              key={log.id}
              className={`flex items-baseline gap-2 font-mono text-[11px] ${log.level === "error" ? "text-danger/80" : "text-foreground/70"}`}
            >
              <span className="shrink-0 text-[9px] text-muted">{formatTime(log.timestamp)}</span>
              {log.level === "error" && <AlertTriangle size={10} className="shrink-0 translate-y-px" />}
              <span>{log.message}</span>
            </li>
          )
        )}
      </ul>
    </>
  );
}

/** Setup, body and traits as three short groups instead of one long list. */
function SelectionView({ groups }: { groups: readonly (readonly (readonly [string, string])[])[] }) {
  return (
    <Block>
      <div className="space-y-2.5 divide-y divide-border/60 [&>*:not(:first-child)]:pt-2.5">
        {groups.map((items, index) => (
          <Rows key={index} items={items} />
        ))}
      </div>
    </Block>
  );
}

/** The generated prompt leads; the semi prompt it came from folds away once there is one. */
function PromptsView({ semiPrompt, generatedPrompt }: { semiPrompt: string; generatedPrompt: string | null }) {
  const [semiOverride, setSemiOverride] = useState<boolean | null>(null);
  const semiOpen = semiOverride ?? !generatedPrompt;

  return (
    <>
      {generatedPrompt ? (
        <PromptBlock label="Generated" text={generatedPrompt} />
      ) : (
        <p className="px-1 font-mono text-[11px] text-muted">Nothing generated yet.</p>
      )}
      <Block
        label="Semi prompt"
        action={
          <button
            type="button"
            onClick={() => setSemiOverride(!semiOpen)}
            aria-expanded={semiOpen}
            title={semiOpen ? "Collapse" : "Expand"}
            aria-label={semiOpen ? "Collapse semi prompt" : "Expand semi prompt"}
            className={ICON_BUTTON}
          >
            <ChevronDown size={11} className={`transition-transform ${semiOpen ? "rotate-180" : ""}`} />
          </button>
        }
      >
        {semiOpen && (
          <pre className="whitespace-pre-wrap px-1 font-mono text-[11px] leading-relaxed text-foreground/80">{semiPrompt}</pre>
        )}
      </Block>
    </>
  );
}

export default function LogsTab({
  seed,
  compositionLabel,
  artStyleLabel,
  ratioLabel,
  traitTitles,
  body,
  semiPrompt,
  generatedPrompt,
  onClearLogs,
  onUseSeed,
  canUseSeed,
  logs,
}: LogsTabProps) {
  const [view, setView] = useState<LogsView>("log");
  const current = VIEWS.find((v) => v.id === view) ?? VIEWS[0];

  const hasUnseenError = logs[logs.length - 1]?.level === "error";
  const pillOptions: IconOption<LogsView>[] = VIEWS.map(({ id, label, icon }) => ({
    id,
    label,
    icon,
    badge: id === "log" && hasUnseenError,
  }));

  const groups: [string, string][][] = [
    [["Seed", seed], ["Composition", compositionLabel], ["Style", artStyleLabel], ["Ratio", ratioLabel]],
    describeBody(body).map(([label, value]): [string, string] => [label, value]),
    traitRows(traitTitles),
  ];

  const content: Record<LogsView, ReactNode> = {
    log: <LogView logs={logs} currentSeed={seed} onUseSeed={onUseSeed} canUseSeed={canUseSeed} />,
    selection: <SelectionView groups={groups.filter((g) => g.length > 0)} />,
    prompt: <PromptsView semiPrompt={semiPrompt} generatedPrompt={generatedPrompt} />,
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 xl:gap-4">
      <SectionTitle
        icon={current.icon}
        aside={
          <div className="flex items-center gap-2">
            {view === "log" && logs.length > 0 && (
              <button type="button" onClick={onClearLogs} title="Clear log" aria-label="Clear log" className={ICON_BUTTON}>
                <Eraser size={11} />
              </button>
            )}
            <IconPill options={pillOptions} value={view} onChange={setView} />
          </div>
        }
      >
        {current.title}
      </SectionTitle>
      {/* Starts right under the title (negative margin cancels the flex gap), so the fade zone is the only space between them. */}
      <div className="relative -mt-3 min-h-0 flex-1 xl:-mt-4">
        <div className={`flex h-full flex-col gap-3 overflow-y-auto pr-0.5 ${FADE_PADDING}`}>{content[view]}</div>
        <EdgeFades />
      </div>
    </div>
  );
}
