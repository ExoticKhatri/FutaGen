import { useCallback, useRef, useState } from "react";
import type { PhaseId } from "@/lib/flow/phases";
import { NO_RUN, runFlow, type GenerationInput, type RunState } from "@/lib/flow/run";
import type { Character } from "@/lib/profile/character";
import type { CharacterProfile } from "@/lib/profile/profile";
import type { AppSettings } from "@/lib/settings/appSettings";
import { generateImages, generatePrompt, uploadImages } from "@/services/aiService";
import { addToFeed } from "@/services/datingService";
import { writeCastProfiles } from "@/services/profileService";

/** The Generate flow as the page sees it: the latest run (lib/flow/run.ts) and how to start one. */
export function useGeneration(settings: AppSettings) {
  const [run, setRun] = useState<RunState>(NO_RUN);
  // A run costs money, so a second press is refused here at once, without waiting for a render to lock the button.
  const busy = useRef(false);

  // The profiles of this visit, newest first, so a new one doesn't repeat them.
  const written = useRef<readonly CharacterProfile[]>([]);

  const writeProfile = useCallback(async (character: Character) => {
    const { profiles, error } = await writeCastProfiles([character], written.current);
    written.current = [...profiles, ...written.current];
    return { profile: profiles[0] ?? null, error };
  }, []);

  const generate = useCallback(
    async (input: GenerationInput, blocked: ReadonlySet<PhaseId>) => {
      if (busy.current) return;
      busy.current = true;
      try {
        await runFlow({
          input,
          blocked,
          settings,
          steps: { writeProfile, generatePrompt, generateImages, uploadImages, addToFeed },
          update: (change) => setRun((prev) => ({ ...prev, ...change })),
        });
      } finally {
        busy.current = false;
      }
    },
    [settings, writeProfile]
  );

  return { run, generate };
}
