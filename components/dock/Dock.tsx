import { memo, type KeyboardEvent } from "react";
import { Dices, Heart, House, Library, Loader2, Settings, Wand2, Workflow } from "lucide-react";
import { VIEW_TABS, type ViewTab } from "@/lib/view";
import DockButton from "./DockButton";

interface DockProps {
  onReroll: () => void;
  onOpenSettings: () => void;
  onOpenDiscover: () => void;
  onOpenHome: () => void;
  /** With nothing to run, this opens the flow so the user can see what is blocked. */
  onGenerate: () => void;
  isGenerating: boolean;
  /** True when every runnable phase of the flow is blocked. */
  nothingToRun: boolean;
  /** Generating would pay for a character the user has not finished entering. */
  seedIncomplete: boolean;
  activeTab: ViewTab;
  onTabChange: (tab: ViewTab) => void;
}

const TAB_ICONS: Record<ViewTab, typeof Library> = { flow: Workflow, library: Library };
const LOCKED_TITLE = "Locked while generating";
const DIVIDER = "mx-0.5 h-4 w-px shrink-0 bg-border/70 sm:mx-1 sm:h-5";

/** Left and right arrows move between the toolbar's buttons. */
function moveFocus(e: KeyboardEvent<HTMLDivElement>) {
  const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
  if (step === 0) return;
  const buttons = [...e.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
  const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
  if (current === -1) return;
  e.preventDefault();
  buttons[(current + step + buttons.length) % buttons.length].focus();
}

function generateText({ isGenerating, nothingToRun, seedIncomplete }: Pick<DockProps, "isGenerating" | "nothingToRun" | "seedIncomplete">) {
  if (isGenerating) return { label: "Running", title: LOCKED_TITLE };
  if (nothingToRun) return { label: "Nothing to run, open the flow", title: "Every phase is blocked — open the flow to enable one" };
  if (seedIncomplete) return { label: "Generate, needs a complete seed", title: "The seed is incomplete — finish it or reroll" };
  return { label: "Generate", title: "Run the flow (Ctrl+Enter)" };
}

export const Dock = memo(function Dock({ onReroll, onOpenSettings, onOpenDiscover, onOpenHome, onGenerate, isGenerating, nothingToRun, seedIncomplete, activeTab, onTabChange }: DockProps) {
  const generate = generateText({ isGenerating, nothingToRun, seedIncomplete });
  const activeIndex = VIEW_TABS.findIndex((tab) => tab.id === activeTab);

  return (
    // Floats over the page on phones (the page leaves room for it); part of the preview column from md up.
    <div data-bottom-overlay className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-2 md:static md:z-auto md:mt-4 md:px-0">
      <div
        role="toolbar"
        aria-label="Dock"
        onKeyDown={moveFocus}
        className="flex items-center rounded-full border border-border bg-linear-to-b from-white/10 to-white/3 px-1 py-1.5 shadow-lg shadow-black/50 backdrop-blur-xl backdrop-saturate-150 [--dock-button:2.75rem] [--dock-gap:0px] gap-(--dock-gap) sm:px-2 sm:[--dock-button:2.5rem] sm:[--dock-gap:0.25rem]"
      >
        {/* The narrowest phones have no room for it; there the browser's back button does the job. */}
        <DockButton label="Home" title={isGenerating ? LOCKED_TITLE : "Home"} onClick={onOpenHome} disabled={isGenerating} className="max-[359px]:hidden">
          <House size={16} />
        </DockButton>

        <DockButton label="Reroll seed" title={isGenerating ? LOCKED_TITLE : "Reroll seed"} onClick={onReroll} disabled={isGenerating}>
          <Dices size={16} />
        </DockButton>

        <div className={DIVIDER} />

        <div role="group" aria-label="Views" className="relative flex gap-(--dock-gap)">
          {/* One highlight that slides to the open tab: a button's width plus the gap per step. */}
          <span
            aria-hidden
            className="absolute left-0 top-0 size-(--dock-button) rounded-full bg-accent/15 transition-[translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{ translate: `calc(${activeIndex} * (var(--dock-button) + var(--dock-gap))) 0` }}
          />
          {VIEW_TABS.map(({ id, label }) => {
            const Icon = TAB_ICONS[id];
            const isActive = activeTab === id;
            return (
              <DockButton key={id} label={label} variant={isActive ? "current" : "icon"} pressed={isActive} onClick={() => onTabChange(id)}>
                <Icon size={16} />
              </DockButton>
            );
          })}
        </div>

        <div className={DIVIDER} />

        <DockButton
          variant="primary"
          label={generate.label}
          title={generate.title}
          shortcuts="Control+Enter Meta+Enter"
          onClick={onGenerate}
          disabled={isGenerating || (seedIncomplete && !nothingToRun)}
          className={nothingToRun ? "opacity-40" : ""}
        >
          {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
          <span className="hidden sm:inline">{isGenerating ? "Running" : "Generate"}</span>
        </DockButton>

        <div className={DIVIDER} />

        <DockButton label="Discover" title={isGenerating ? LOCKED_TITLE : "Discover — the dating page"} onClick={onOpenDiscover} disabled={isGenerating}>
          <Heart size={16} />
        </DockButton>

        <DockButton label="Settings" title={isGenerating ? LOCKED_TITLE : "Settings"} onClick={onOpenSettings} disabled={isGenerating}>
          <Settings size={16} />
        </DockButton>

        <span role="status" className="sr-only">
          {isGenerating ? "Generating" : ""}
        </span>
      </div>
    </div>
  );
});
