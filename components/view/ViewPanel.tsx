import { LogEntry } from "@/types/logs";
import type { FlowViewProps } from "./flow/FlowView";
import LogsTab, { type LogsView } from "./LogsTab";
import OutputTab, { OutputImage } from "./OutputTab";
import LibraryTab from "./LibraryTab";

export type ViewTab = "output" | "logs" | "library";

interface ViewPanelProps {
  seed: string;
  logsView: LogsView;
  onLogsViewChange: (view: LogsView) => void;
  flow: FlowViewProps;
  onClearLogs: () => void;
  /** Puts a seed from the log back into the seed editor. */
  onUseSeed: (seed: string) => void;
  activeTab: ViewTab;
  logs: LogEntry[];
  images: OutputImage[];
  imageError: string | null;
}

/** The bordered, rounded card — which tab shows is now driven by the Dock, not an in-panel header. */
export default function ViewPanel({
  seed,
  logsView,
  onLogsViewChange,
  flow,
  onClearLogs,
  onUseSeed,
  activeTab,
  logs,
  images,
  imageError,
}: ViewPanelProps) {
  return (
    <div className="relative z-0 flex-1 min-h-0 overflow-hidden flex flex-col rounded-2xl border border-border bg-surface p-3 xl:p-4 2xl:p-5">
      {activeTab === "output" && (
        <OutputTab
          seed={seed}
          images={images}
          runs={flow.runs}
          blocked={flow.blocked}
          imageError={imageError}
        />
      )}

      {activeTab === "logs" && (
        <LogsTab
          seed={seed}
          view={logsView}
          onViewChange={onLogsViewChange}
          flow={flow}
          onClearLogs={onClearLogs}
          onUseSeed={onUseSeed}
          canUseSeed={!flow.isGenerating}
          logs={logs}
        />
      )}

      {activeTab === "library" && <LibraryTab />}
    </div>
  );
}
