import { Activity, memo, type ReactNode } from "react";
import dynamic from "next/dynamic";
import ErrorBoundary from "@/components/error/ErrorBoundary";
import type { ViewNavigation } from "@/hooks/page/useViewNavigation";
import type { FlowData } from "@/types/flow";
import FlowTab from "./flow/FlowTab";
import MasonrySkeleton from "./library/MasonrySkeleton";

// Only needed once the Library tab is opened, so it stays out of the first load.
const LibraryTab = dynamic(() => import("./library/LibraryTab"), { loading: () => <MasonrySkeleton /> });

/** One tab's area. Showing it replays the entrance, and an error inside it stays inside it. */
function TabFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 animate-tab-in flex-col">
      <ErrorBoundary>{children}</ErrorBoundary>
    </div>
  );
}

interface ViewPanelProps {
  flow: FlowData;
  view: ViewNavigation;
  onUseSeed: (seed: string) => void;
}

/** The bordered, rounded card — which tab shows is driven by the Dock, not an in-panel header. */
export default memo(function ViewPanel({ flow, view, onUseSeed }: ViewPanelProps) {
  const { activeTab, openImage, setOpenImage, openItem, setOpenItem } = view;

  return (
    // --panel-pad is also what a tab uses to reach the card's edges.
    <div className="relative z-0 flex-1 min-h-0 overflow-hidden flex flex-col rounded-2xl border border-border bg-surface p-(--panel-pad) [--panel-pad:0.75rem] xl:[--panel-pad:1rem] 2xl:[--panel-pad:1.25rem]">
      {/* Hidden, not removed: open cards and the scroll position are still there on return. */}
      <Activity mode={activeTab === "flow" ? "visible" : "hidden"}>
        <TabFrame>
          <FlowTab flow={flow} openImage={openImage} onOpenImage={setOpenImage} />
        </TabFrame>
      </Activity>

      {activeTab === "library" && (
        <TabFrame>
          <LibraryTab openItem={openItem} onOpenItem={setOpenItem} onUseSeed={onUseSeed} canUseSeed={!flow.running} latestSave={flow.saveOutcome} />
        </TabFrame>
      )}
    </div>
  );
});
