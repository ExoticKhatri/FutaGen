import { useCallback, useRef, useState } from "react";
import type { PhaseId } from "@/lib/flow/phases";
import { NO_RUN, runFlow, type GenerationInput, type RunState } from "@/lib/flow/run";
import type { AppSettings } from "@/lib/settings/appSettings";
import { generateImages, generatePrompt } from "@/services/aiService";

/** The Generate flow as the page sees it: the latest run (lib/flow/run.ts) and how to start one. */
export function useGeneration(settings: AppSettings) {
  const [run, setRun] = useState<RunState>(NO_RUN);
  // A run costs money, so a second press is refused here at once, without waiting for a render to lock the button.
  const busy = useRef(false);

  const generate = useCallback(
    async (input: GenerationInput, blocked: ReadonlySet<PhaseId>) => {
      if (busy.current) return;
      busy.current = true;
      try {
        await runFlow({
          input,
          blocked,
          settings,
          steps: { generatePrompt, generateImages },
          update: (change) => setRun((prev) => ({ ...prev, ...change })),
        });
      } finally {
        busy.current = false;
      }
    },
    [settings]
  );

  return { run, generate };
}
