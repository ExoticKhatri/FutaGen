import { Image as ImageIcon, ListChecks } from "lucide-react";
import type { ViewTab } from "./ViewPanel";

interface TabHeaderProps {
  activeTab: ViewTab;
  onChange: (tab: ViewTab) => void;
}

const TABS: { id: ViewTab; label: string; icon: typeof ListChecks }[] = [
  { id: "traits", label: "Traits & Prompt", icon: ListChecks },
  { id: "output", label: "Output", icon: ImageIcon },
];

/** Folder-tab style header, meant to sit directly above (and overlap) the view panel's top edge. */
export default function TabHeader({ activeTab, onChange }: TabHeaderProps) {
  return (
    <div className="relative z-10 flex shrink-0 justify-end gap-1">
      {TABS.map(({ id, label, icon: Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className={`
              -mb-px flex items-center gap-1.5 rounded-t-lg border border-b-0 px-4 py-2.5
              text-[10px] font-bold uppercase tracking-[0.2em] transition-all duration-300
              ${isActive
                ? "border-border bg-surface text-accent shadow-[0_-4px_15px_var(--accent-glow)]"
                : "border-transparent bg-transparent text-muted hover:text-foreground/70"
              }
            `}
          >
            <Icon size={12} />
            {label}
          </button>
        );
      })}
    </div>
  );
}
