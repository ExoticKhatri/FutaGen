import { useCallback, useMemo, useState } from "react";
import type { ViewTab } from "@/lib/view";
import type { LibraryItem } from "@/types/library";

export type ViewNavigation = ReturnType<typeof useViewNavigation>;

/** Which tab of the view panel is open, and which image is open in each: one of the run over the Flow tab, a saved one in the Library tab. */
export function useViewNavigation() {
  const [activeTab, setActiveTab] = useState<ViewTab>("flow");
  /** Index of the image open over the Flow tab, or null. */
  const [openImage, setOpenImage] = useState<number | null>(null);
  /** The saved image shown in detail in the Library tab, or null for its grid. */
  const [openItem, setOpenItem] = useState<LibraryItem | null>(null);

  /** Choosing a tab, including the one already open, closes an open image. */
  const selectTab = useCallback((tab: ViewTab) => {
    setActiveTab(tab);
    setOpenImage(null);
    setOpenItem(null);
  }, []);

  /** Brings the phases into view so a run can be watched. */
  const showForRun = useCallback(() => selectTab("flow"), [selectTab]);

  // One object, kept identical until something in it changes, so the panel can take it whole and stay memoised.
  return useMemo(
    () => ({ activeTab, selectTab, openImage, setOpenImage, openItem, setOpenItem, showForRun }),
    [activeTab, selectTab, openImage, openItem, showForRun]
  );
}
