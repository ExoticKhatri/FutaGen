import { AlertTriangle } from "lucide-react";
import type { BodyValues } from "@/lib/body/model";
import { describeBody } from "@/lib/body/prompt";
import { traitRows } from "@/lib/library/rows";
import { TraitTitles } from "@/types/data";
import { LogEntry } from "@/types/logs";
import { useClipboard } from "../../utils/useClipboard";
import CopyButton from "./CopyButton";
import { Block, Rows } from "./parts";

interface LogsTabProps {
  seed: string;
  compositionLabel: string;
  artStyleLabel: string;
  ratioLabel: string;
  traitTitles: TraitTitles | null;
  body: BodyValues;
  logs: LogEntry[];
}

const formatTime = (timestamp: number) =>
  new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

export default function LogsTab({ seed, compositionLabel, artStyleLabel, ratioLabel, traitTitles, body, logs }: LogsTabProps) {
  const promptClipboard = useClipboard();

  // Most recent failure that still carries a prompt to copy.
  const failure = [...logs].reverse().find((l) => l.level === "error" && l.prompt);

  const selection: [string, string][] = [
    ["Seed", seed],
    ["Composition", compositionLabel],
    ["Style", artStyleLabel],
    ["Ratio", ratioLabel],
    ...describeBody(body).map(([label, value]): [string, string] => [label, value]),
    ...traitRows(traitTitles),
  ];

  return (
    <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-0.5">
      <Block label="Selection">
        <Rows items={selection} />
      </Block>

      {failure?.prompt && (
        <Block
          label="Failed prompt"
          tone="danger"
          action={<CopyButton text={failure.prompt} copied={promptClipboard.copied} onCopy={promptClipboard.copy} />}
        >
          <pre className="whitespace-pre-wrap px-1 font-mono text-[11px] leading-relaxed text-foreground/80">{failure.prompt}</pre>
        </Block>
      )}

      <Block label="Log">
        {logs.length > 0 ? (
          <ul className="space-y-1.5 px-1">
            {[...logs].reverse().map((log) => (
              <li
                key={log.id}
                className={`flex items-baseline gap-2 font-mono text-[11px] ${log.level === "error" ? "text-danger/80" : "text-foreground/70"}`}
              >
                <span className="shrink-0 text-[9px] text-muted">{formatTime(log.timestamp)}</span>
                {log.level === "error" && <AlertTriangle size={10} className="shrink-0 translate-y-px" />}
                <span>{log.message}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-1 font-mono text-[11px] text-muted">—</p>
        )}
      </Block>
    </div>
  );
}
