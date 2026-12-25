"use client";

import type { ReactNode } from "react";
import { AlertTriangle, ArrowRight, Check, Eraser, ScrollText, Workflow } from "lucide-react";
import { LogEntry } from "@/types/logs";
import { useClipboard } from "../../utils/useClipboard";
import CopyButton from "./CopyButton";
import FlowView, { type FlowViewProps } from "./flow/FlowView";
import { Block, EdgeFades, FADE_PADDING, ICON_BUTTON, ICON_GHOST, IconPill, SectionTitle, type IconOption } from "./parts";

export type LogsView = "log" | "flow";

interface ViewDef {
  id: LogsView;
  title: string;
  label: string;
  icon: ReactNode;
}

const VIEWS: readonly ViewDef[] = [
  { id: "log", title: "Log", label: "Log", icon: <ScrollText size={12} /> },
  { id: "flow", title: "Flow", label: "Flow", icon: <Workflow size={12} /> },
];

interface LogsTabProps {
  seed: string;
  view: LogsView;
  onViewChange: (view: LogsView) => void;
  flow: FlowViewProps;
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

export default function LogsTab({ seed, view, onViewChange, flow, onClearLogs, onUseSeed, canUseSeed, logs }: LogsTabProps) {
  const current = VIEWS.find((v) => v.id === view) ?? VIEWS[0];

  const hasUnseenError = logs[logs.length - 1]?.level === "error";
  const pillOptions: IconOption<LogsView>[] = VIEWS.map(({ id, label, icon }) => ({
    id,
    label,
    icon,
    badge: id === "log" && hasUnseenError,
  }));

  const content: Record<LogsView, ReactNode> = {
    log: <LogView logs={logs} currentSeed={seed} onUseSeed={onUseSeed} canUseSeed={canUseSeed} />,
    flow: <FlowView {...flow} />,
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
            <IconPill options={pillOptions} value={view} onChange={onViewChange} />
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
