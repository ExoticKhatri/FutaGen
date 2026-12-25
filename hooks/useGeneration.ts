import { useCallback, useState } from "react";
import type { OutputImage } from "@/components/view/OutputTab";
import type { BodyValues } from "@/lib/body/model";
import { IDLE_RUNS, type PhaseId, type PhaseRun, type PhaseRuns, type RunnablePhaseId } from "@/lib/flow/phases";
import { buildGenerationMeta } from "@/lib/library/buildMeta";
import { withRequirements, type PromptRequirements } from "@/lib/prompt/rules";
import type { ResolvedSelection } from "@/lib/selection";
import type { AppSettings } from "@/lib/settings/appSettings";
import { generateImages, generatePrompt } from "@/services/aiService";
import type { TraitTitles } from "@/types/data";
import type { SaveOutcome } from "@/types/library";
import type { LogEntry } from "@/types/logs";

/** Seed entries logged closer together than this are one event (React StrictMode runs the first randomize twice in dev). */
const SEED_COALESCE_MS = 100;

/** Everything one Generate press is built from — snapshotted when the button is pressed. */
export interface GenerationInput {
  seed: string;
  semiPrompt: string;
  requirements: PromptRequirements;
  selection: ResolvedSelection;
  traitTitles: TraitTitles | null;
  body: BodyValues;
}

/**
 * The Generate flow: enhance the prompt, generate (and save) the images, and report
 * progress to the logs. Owns the output state the view panel renders.
 */
export function useGeneration(settings: AppSettings) {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [images, setImages] = useState<OutputImage[]>([]);
  const [phaseRuns, setPhaseRuns] = useState<PhaseRuns>(IDLE_RUNS);
  const [imageError, setImageError] = useState<string | null>(null);
  /** How the latest image batch went in the library, or null before one / when nothing was saved. */
  const [saveOutcome, setSaveOutcome] = useState<SaveOutcome | null>(null);
  /** The enhanced prompt of the latest generation, or null before one / when enhancement failed. */
  const [generatedPrompt, setGeneratedPrompt] = useState<string | null>(null);

  const makeSeedEntry = (seed: string): LogEntry => ({
    id: crypto.randomUUID(),
    message: "Seed",
    level: "info",
    timestamp: Date.now(),
    seed,
  });

  /** Records a seed that just became current (a reroll). */
  const logSeed = useCallback((seed: string) => {
    const entry = makeSeedEntry(seed);
    setLogs((prev) => {
      const last = prev[prev.length - 1];
      const isRepeat = last?.seed !== undefined && entry.timestamp - last.timestamp < SEED_COALESCE_MS;
      return isRepeat ? [...prev.slice(0, -1), entry] : [...prev, entry];
    });
  }, []);

  /** Empties the log but keeps the seed that is current, so the log is never blank. */
  const clearLogs = useCallback((currentSeed: string) => {
    setLogs(currentSeed ? [makeSeedEntry(currentSeed)] : []);
  }, []);

  const pushLog = useCallback((message: string, level: LogEntry["level"] = "info", prompt?: string) => {
    setLogs((prev) => [...prev, { id: crypto.randomUUID(), message, level, timestamp: Date.now(), prompt }]);
  }, []);

  const setRun = useCallback((id: RunnablePhaseId, run: PhaseRun) => {
    setPhaseRuns((prev) => ({ ...prev, [id]: run }));
  }, []);

  // Returns the enhanced prompt on success, or null on failure — never relies on
  // React state having flushed, so the caller can chain straight into image generation.
  const runPromptGeneration = useCallback(
    async ({ semiPrompt, requirements }: GenerationInput): Promise<string | null> => {
      setRun("enhance", { status: "running", error: null });
      const result = await generatePrompt(semiPrompt, settings);

      if (result.error || !result.prompt) {
        const error = result.error ?? "empty prompt";
        setRun("enhance", { status: "error", error });
        pushLog(`Prompt generation failed: ${error}`, "error", semiPrompt);
        return null;
      }
      setRun("enhance", { status: "done", error: null });
      pushLog("Prompt generated");
      // The enhancer can still drop a rule while rewriting, so the key ones are restated in code.
      return withRequirements(result.prompt, requirements);
    },
    [settings, pushLog, setRun]
  );

  const runImageGeneration = useCallback(
    async (prompt: string, input: GenerationInput) => {
      setRun("image", { status: "running", error: null });
      setImageError(null);
      setSaveOutcome(null);

      const meta = buildGenerationMeta({
        seed: input.seed,
        composition: input.selection.composition,
        artStyle: input.selection.artStyle,
        ratio: input.selection.ratio,
        traitTitles: input.traitTitles,
        body: input.body,
        semiPrompt: input.semiPrompt,
        prompt,
        settings,
      });
      const result = await generateImages(prompt, settings, input.selection.ratio.id, meta);

      if (result.error) {
        setRun("image", { status: "error", error: result.error });
        setImageError(result.error);
        pushLog(`Image generation failed: ${result.error}`, "error", prompt);
      } else {
        setRun("image", { status: "done", error: null });
        setImages(result.images);
        setSaveOutcome(result.save);
        pushLog(`Image generated (${result.images.length})`);
        if (result.save.error) {
          pushLog(`Library: saved ${result.save.saved}/${result.images.length} — ${result.save.error}`, "error");
        } else {
          pushLog(`Saved ${result.save.saved} image(s) to the library`);
        }
      }
    },
    [settings, pushLog, setRun]
  );

  // Runs the phases the user has not blocked, in order: the enhanced prompt feeds image generation
  // (the semi prompt stands in if enhancement is blocked or failed).
  const generate = useCallback(
    async (input: GenerationInput, blocked: ReadonlySet<PhaseId>) => {
      setGeneratedPrompt(null);
      setPhaseRuns(IDLE_RUNS);
      setSaveOutcome(null);

      let finalPrompt: string | null = null;
      if (blocked.has("enhance")) {
        pushLog("Enhanced prompt blocked — using the semi prompt");
      } else {
        finalPrompt = await runPromptGeneration(input);
        setGeneratedPrompt(finalPrompt);
      }

      if (blocked.has("image")) {
        pushLog("Image generation blocked — stopped at the prompt");
        return;
      }
      await runImageGeneration(finalPrompt ?? input.semiPrompt, input);
    },
    [runPromptGeneration, runImageGeneration, pushLog]
  );

  const isGeneratingPrompt = phaseRuns.enhance.status === "running";
  const isGeneratingImage = phaseRuns.image.status === "running";

  return {
    logs,
    images,
    imageError,
    generatedPrompt,
    phaseRuns,
    saveOutcome,
    clearLogs,
    logSeed,
    isGeneratingPrompt,
    isGeneratingImage,
    isGenerating: isGeneratingPrompt || isGeneratingImage,
    generate,
  };
}
