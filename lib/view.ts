/** The tabs of the preview panel, in the order the dock shows them. */
export const VIEW_TABS = [
  { id: "flow", label: "Flow" },
  { id: "library", label: "Library" },
] as const;

export type ViewTab = (typeof VIEW_TABS)[number]["id"];
