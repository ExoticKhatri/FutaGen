import type { AspectRatioId } from "@/lib/options/aspectRatio";
import type { ResolvedSelection } from "@/lib/options/selection";
import { withRequirements, type PromptRequirements } from "@/lib/prompt/rules";
import type { AppSettings } from "@/lib/settings/appSettings";
import type { generateImages, generatePrompt } from "@/services/aiService";
import type { GenerationDetails, SaveOutcome } from "@/types/library";
import type { OutputImage, Shortfall, UnusedPrompt } from "@/types/output";
import { toOutputImage } from "./outputImage";
import { IDLE_RUNS, type PhaseId, type PhaseRun, type PhaseRuns, type RunnablePhaseId } from "./phases";

/** Everything one Generate press is built from, fixed at the moment the button is pressed. */
export interface GenerationInput {
  seed: string;
  semiPrompt: string;
  requirements: PromptRequirements;
  selection: ResolvedSelection;
}

/** The latest run and what it has produced so far. */
export interface RunState {
  /** True from the button press until the last phase has ended, with no gap between phases. */
  running: boolean;
  runs: PhaseRuns;
  /** What the run started from, to tell when the selection has moved on; null before the first one. */
  source: { semiPrompt: string; ratioId: AspectRatioId } | null;
  /** The enhanced prompt, or null when enhancement was skipped or failed. */
  generatedPrompt: string | null;
  /** The prompt of a run that ended without an image, or null. */
  unusedPrompt: UnusedPrompt | null;
  /** The latest images. These three stay from an earlier run until a new one delivers. */
  images: OutputImage[];
  saveOutcome: SaveOutcome | null;
  shortfall: Shortfall | null;
}

export const NO_RUN: RunState = {
  running: false,
  runs: IDLE_RUNS,
  source: null,
  generatedPrompt: null,
  unusedPrompt: null,
  images: [],
  saveOutcome: null,
  shortfall: null,
};

export const UNEXPECTED_ERROR_MESSAGE =
  "Something unexpected went wrong. If images were being made, check the Library before trying again.";

/** The two server calls, handed in so the run can be tested without them. */
export interface RunSteps {
  generatePrompt: typeof generatePrompt;
  generateImages: typeof generateImages;
}

interface RunOptions {
  input: GenerationInput;
  blocked: ReadonlySet<PhaseId>;
  settings: AppSettings;
  steps: RunSteps;
  /** Receives each change as it happens. */
  update: (change: Partial<RunState>) => void;
}

const DONE: PhaseRun = { status: "done", error: null };
const RUNNING: PhaseRun = { status: "running", error: null };
const failed = (error: string): PhaseRun => ({ status: "error", error });

async function makeImages(prompt: string, { input, settings, steps }: RunOptions): Promise<Partial<RunState> | { error: string }> {
  const details: GenerationDetails = {
    seed: input.seed,
    mode: input.selection.mode.id,
    framingId: input.selection.framing.id,
    artStyleId: input.selection.artStyle.id,
    semiPrompt: input.semiPrompt,
    promptProvider: settings.promptProvider,
  };
  const result = await steps.generateImages(prompt, settings, input.selection.ratio.id, details);
  if (result.error) return { error: result.error };

  const missing = result.images.length < settings.imageCount;
  return {
    images: result.images.map(toOutputImage),
    saveOutcome: result.save,
    shortfall: missing ? { asked: settings.imageCount, reason: result.missingReason ?? null } : null,
  };
}

/**
 * Runs the phases the user has not blocked, in order: the enhanced prompt feeds image generation (the semi
 * prompt stands in if enhancement is blocked or failed). Never rejects, and always ends with nothing running.
 */
export async function runFlow(options: RunOptions): Promise<void> {
  const { input, blocked, settings, steps, update } = options;
  let runs = IDLE_RUNS;
  let current: RunnablePhaseId = "enhance";
  let prompt: UnusedPrompt = { kind: "semi", text: input.semiPrompt };

  const setCurrent = (run: PhaseRun, change: Partial<RunState> = {}) => {
    runs = { ...runs, [current]: run };
    update({ ...change, runs });
  };

  update({
    running: true,
    runs,
    source: { semiPrompt: input.semiPrompt, ratioId: input.selection.ratio.id },
    generatedPrompt: null,
    unusedPrompt: null,
  });

  try {
    if (!blocked.has("enhance")) {
      setCurrent(RUNNING);
      const result = await steps.generatePrompt(input.semiPrompt, settings);
      if (result.error || !result.prompt) {
        setCurrent(failed(result.error ?? "empty prompt"));
      } else {
        // The enhancer can still drop a rule while rewriting, so the key ones are restated in code.
        prompt = { kind: "enhanced", text: withRequirements(result.prompt, input.requirements) };
        setCurrent(DONE, { generatedPrompt: prompt.text });
      }
    }

    if (blocked.has("image")) {
      update({ unusedPrompt: prompt });
      return;
    }
    current = "image";
    setCurrent(RUNNING);
    const outcome = await makeImages(prompt.text, options);
    if ("error" in outcome) setCurrent(failed(outcome.error), { unusedPrompt: prompt });
    else setCurrent(DONE, outcome);
  } catch (error) {
    console.error("The generation run broke off", error);
    setCurrent(failed(UNEXPECTED_ERROR_MESSAGE), { unusedPrompt: prompt });
  } finally {
    update({ running: false });
  }
}
