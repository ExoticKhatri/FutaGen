"use client";

import { useCallback, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import ControlsPanel from "@/components/controls/ControlsPanel";
import ErrorBoundary from "@/components/error/ErrorBoundary";
import { Dock } from "@/components/dock/Dock";
import ViewPanel from "@/components/view/ViewPanel";
import { useAppSettings } from "@/hooks/page/useAppSettings";
import { useCharacterSeed } from "@/hooks/page/useCharacterSeed";
import { useFlowPlan } from "@/hooks/page/useFlowPlan";
import { useGeneration } from "@/hooks/page/useGeneration";
import { useGeneratorDraft } from "@/hooks/page/useGeneratorDraft";
import { useLeaveWarning } from "@/hooks/shared/useLeaveWarning";
import { useStableCallback } from "@/hooks/shared/useStableCallback";
import { useSubmitShortcut } from "@/hooks/shared/useSubmitShortcut";
import { useViewNavigation } from "@/hooks/page/useViewNavigation";
import { hasRunnablePhase } from "@/lib/flow/phases";
import { outdatedPhases } from "@/lib/flow/status";
import { isCompleteSeed } from "@/lib/seed/normalize";
import type { FlowData } from "@/types/flow";

// Only built when the settings are opened.
const SettingsModal = dynamic(() => import("@/components/dock/settings/SettingsModal"));

/**
 * The generator: wires the character, the draft, the flow plan and the generation to the two panels.
 *
 * Layout: the panels sit side by side from md up and stack below that. On phones the preview fills the
 * screen minus the room the floating dock takes (6rem: its height plus the gap), so its tabs have
 * a fixed height to scroll within, and the page ends with padding so the dock never covers the last controls.
 * The controls column is `relative`: otherwise the hidden screen-reader texts in it, which are absolutely
 * positioned, escape its scrolling and make the whole page longer.
 */
export default function HerPage() {
  const router = useRouter();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const { settings, saveSettings, envKeys, storedKeys } = useAppSettings();
  const { run, generate } = useGeneration(settings);
  const isGenerating = run.running;
  useLeaveWarning(isGenerating);
  const character = useCharacterSeed();
  const plan = useFlowPlan();
  const draft = useGeneratorDraft(character, settings.mode, settings.background);
  const view = useViewNavigation();

  const { reroll } = character;
  const { showForRun } = view;
  const { buildInput } = draft;
  const nothingToRun = !hasRunnablePhase(settings.mode, plan.blocked);
  const seedIncomplete = !isCompleteSeed(character.seed);

  // Stable, so a seed change doesn't re-render the dock.
  const handleReroll = useStableCallback(() => {
    if (!isGenerating) reroll();
  });

  const handleGenerate = useStableCallback(async () => {
    if (isGenerating || (seedIncomplete && !nothingToRun)) return;
    // With every phase blocked this lands on the flow view, which says why nothing runs.
    showForRun();
    if (!nothingToRun) await generate(buildInput(), plan.blocked);
  });
  useSubmitShortcut(handleGenerate, !settingsOpen);

  const openSettings = useCallback(() => setSettingsOpen(true), []);
  const openHome = useCallback(() => router.push("/"), [router]);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);

  const flow = useMemo<FlowData>(
    () => ({
      ...run,
      mode: settings.mode,
      selectionGroups: draft.selectionGroups,
      semiPrompt: draft.semiPrompt,
      blocked: plan.blocked,
      onToggleBlock: plan.toggle,
      outdated: outdatedPhases(run.source, { seed: character.seed, semiPrompt: draft.semiPrompt, ratioId: draft.output.ratioId }),
    }),
    [run, settings.mode, character.seed, draft.selectionGroups, draft.semiPrompt, draft.output.ratioId, plan.blocked, plan.toggle]
  );

  return (
    <main className="flex min-h-dvh flex-col gap-4 bg-background p-4 max-md:pb-22 md:h-dvh md:flex-row xl:gap-6 xl:p-6 2xl:gap-8 2xl:p-8">

      <section
        aria-label="Preview"
        className="flex h-[calc(100dvh-6rem)] w-full flex-col md:h-full md:min-h-0 md:w-2/5"
      >
        <ViewPanel
          flow={flow}
          view={view}
          onUseSeed={character.setSeed}
        />
        <Dock
          onReroll={handleReroll}
          onOpenSettings={openSettings}
          onOpenHome={openHome}
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
          nothingToRun={nothingToRun}
          seedIncomplete={seedIncomplete}
          activeTab={view.activeTab}
          onTabChange={view.selectTab}
        />
      </section>

      <section
        aria-label="Controls"
        className="w-full md:h-full md:min-h-0 md:relative md:w-3/5 md:overflow-y-auto md:pt-2"
      >
        <ErrorBoundary>
          <ControlsPanel
            character={character}
            output={draft.output}
            disabled={isGenerating}
          />
        </ErrorBoundary>
      </section>

      {settingsOpen && (
        <ErrorBoundary onClose={closeSettings}>
          <SettingsModal
            onClose={closeSettings}
            settings={settings}
            storedKeys={storedKeys}
            onSave={saveSettings}
            envKeys={envKeys}
          />
        </ErrorBoundary>
      )}
    </main>
  );
}