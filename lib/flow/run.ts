import type { AspectRatioId } from "@/lib/options/aspectRatio";
import type { ResolvedSelection } from "@/lib/options/selection";
import { DEFAULT_METERS, rollMeters, type Character } from "@/lib/profile/character";
import { dealPhotoPlan } from "@/lib/profile/photoPlan";
import { finishPicturePrompt, withPhotoPlan } from "@/lib/profile/picturePrompt";
import type { CharacterProfile } from "@/lib/profile/profile";
import { withRequirements, type PromptRequirements } from "@/lib/prompt/rules";
import type { AppSettings } from "@/lib/settings/appSettings";
import type { generateImages, generatePrompt, uploadImages } from "@/services/aiService";
import type { GenerationDetails, SaveOutcome } from "@/types/library";
import type { AddedToFeed, ProfilePhoto } from "@/types/dating";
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

/** The part of the selection that decides whether a result is still up to date. */
export interface RunSource {
  seed: string;
  semiPrompt: string;
  ratioId: AspectRatioId;
}

/** The latest run and what it has produced so far. */
export interface RunState {
  /** True from the button press until the last phase has ended, with no gap between phases. */
  running: boolean;
  runs: PhaseRuns;
  /** What the run started from, to tell when the selection has moved on; null before the first one. */
  source: RunSource | null;
  /** Who she is, written in Profile mode; null when that was skipped or failed. */
  profile: CharacterProfile | null;
  /** The enhanced prompt, or null when enhancement was skipped or failed. */
  generatedPrompt: string | null;
  /** The prompt of a run that ended without an image, or null. */
  unusedPrompt: UnusedPrompt | null;
  /** The latest images. These two stay from an earlier run until a new one delivers. */
  images: OutputImage[];
  shortfall: Shortfall | null;
  /** How the upload of those images went; null until it has ended, or when it was skipped. */
  saveOutcome: SaveOutcome | null;
  /** The separate photos of the latest run, once they are uploaded. */
  feedPhotos: readonly ProfilePhoto[];
}

export const NO_RUN: RunState = {
  running: false,
  runs: IDLE_RUNS,
  source: null,
  profile: null,
  generatedPrompt: null,
  unusedPrompt: null,
  images: [],
  saveOutcome: null,
  shortfall: null,
  feedPhotos: [],
};

export const UNEXPECTED_ERROR_MESSAGE =
  "Something unexpected went wrong. If images were being made, check the Library before trying again.";

/** The server calls, handed in so the run can be tested without them. */
export interface RunSteps {
  writeProfile: (character: Character) => Promise<{ profile: CharacterProfile | null; error: string | null }>;
  generatePrompt: typeof generatePrompt;
  generateImages: typeof generateImages;
  uploadImages: typeof uploadImages;
  addToFeed: (imageIds: readonly string[], profile: CharacterProfile) => Promise<AddedToFeed>;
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

/** What the enhancer is given, and how its answer becomes the final prompt. */
interface Brief {
  /** Who she is, when that was written. */
  profile?: CharacterProfile;
  semiPrompt: string;
  finish: (enhanced: string) => string;
}

/** Reports a phase's progress, with whatever else changed. */
type Report = (id: RunnablePhaseId, run: PhaseRun, change?: Partial<RunState>) => void;

/** Has her profile written. Without one the run goes on, so this never ends it. */
async function makeProfile(character: Character, { blocked, steps }: RunOptions, report: Report): Promise<CharacterProfile | null> {
  if (blocked.has("profile")) return null;
  report("profile", RUNNING);
  const { profile, error } = await steps.writeProfile(character);
  report("profile", profile ? DONE : failed(error ?? "No profile came back."), { profile });
  return profile;
}

/** In Profile mode she gets a personality first, and with it a profile and a plan for her photos. */
async function prepareBrief(options: RunOptions, report: Report): Promise<Brief> {
  const { seed, semiPrompt, requirements, selection } = options.input;
  if (selection.mode.id !== "profile") return { semiPrompt, finish: (enhanced) => withRequirements(enhanced, requirements) };

  const character: Character = { seed, meters: rollMeters(DEFAULT_METERS, new Set()) };
  const profile = await makeProfile(character, options, report);
  const plan = dealPhotoPlan(character.meters, { hasStory: profile !== null });
  return {
    profile: profile ?? undefined,
    semiPrompt: withPhotoPlan(semiPrompt, character, profile, plan),
    finish: (enhanced) => finishPicturePrompt(enhanced, requirements, plan),
  };
}

interface MadeImages {
  shown: Pick<RunState, "images" | "shortfall">;
  uploadToken: string | null;
}

async function makeImages(prompt: string, { semiPrompt }: Brief, { input, blocked, settings, steps }: RunOptions): Promise<MadeImages | { error: string }> {
  const details: GenerationDetails = {
    seed: input.seed,
    mode: input.selection.mode.id,
    background: input.selection.background?.id,
    framingId: input.selection.framing.id,
    artStyleId: input.selection.artStyle.id,
    semiPrompt,
    promptProvider: settings.promptProvider,
  };
  const result = await steps.generateImages(prompt, settings, input.selection.ratio.id, blocked.has("upload") ? null : details);
  if (result.error) return { error: result.error };

  const missing = result.images.length < settings.imageCount;
  return {
    shown: {
      images: result.images.map(toOutputImage),
      shortfall: missing ? { asked: settings.imageCount, reason: result.missingReason ?? null } : null,
    },
    uploadToken: result.uploadToken,
  };
}

/** Saves the new images to the library. Returns null when that is switched off. */
async function uploadToLibrary(uploadToken: string | null, { blocked, steps }: RunOptions, report: Report): Promise<SaveOutcome | null> {
  if (!uploadToken || blocked.has("upload")) return null;
  report("upload", RUNNING);
  const outcome = await steps.uploadImages(uploadToken);
  report("upload", outcome.error ? failed(outcome.error) : DONE, { saveOutcome: outcome });
  return outcome;
}

/** Splits the new image and puts her in the feed. Only for a demon with a profile: there is nothing to show without one. */
async function uploadDemon(save: SaveOutcome | null, { profile }: Brief, { blocked, steps }: RunOptions, report: Report): Promise<void> {
  if (!save || !profile || blocked.has("feed")) return;
  report("feed", RUNNING);
  if (!save.ids?.length) return report("feed", failed("The image was not saved to the library, so there is nothing to split."));
  const { photos, error } = await steps.addToFeed(save.ids, profile);
  report("feed", error ? failed(error) : DONE, { feedPhotos: photos });
}

/**
 * Runs the phases the user has not blocked, in order: in Profile mode her profile goes into the semi prompt, and
 * the enhanced prompt feeds image generation (the semi prompt stands in if enhancement is blocked or failed).
 * The images are then uploaded to the library. In Profile mode the image is also split into her photos, which are uploaded with her profile.
 * Never rejects, and always ends with nothing running.
 */
export async function runFlow(options: RunOptions): Promise<void> {
  const { input, blocked, settings, steps, update } = options;
  let runs = IDLE_RUNS;
  // The phase to blame if something breaks.
  let current: RunnablePhaseId = input.selection.mode.id === "profile" ? "profile" : "enhance";
  let prompt: UnusedPrompt = { kind: "semi", text: input.semiPrompt };

  const report: Report = (id, run, change = {}) => {
    current = id;
    runs = { ...runs, [id]: run };
    update({ ...change, runs });
  };

  update({
    running: true,
    runs,
    source: { seed: input.seed, semiPrompt: input.semiPrompt, ratioId: input.selection.ratio.id },
    profile: null,
    generatedPrompt: null,
    unusedPrompt: null,
    feedPhotos: [],
  });

  try {
    const brief = await prepareBrief(options, report);
    prompt = { kind: "semi", text: brief.semiPrompt };

    if (!blocked.has("enhance")) {
      report("enhance", RUNNING);
      const result = await steps.generatePrompt(brief.semiPrompt, settings);
      if (result.error || !result.prompt) {
        report("enhance", failed(result.error ?? "empty prompt"));
      } else {
        // The enhancer can still drop a rule while rewriting, so the key ones are restated in code.
        prompt = { kind: "enhanced", text: brief.finish(result.prompt) };
        report("enhance", DONE, { generatedPrompt: prompt.text });
      }
    }

    if (blocked.has("image")) {
      update({ unusedPrompt: prompt });
      return;
    }
    report("image", RUNNING);
    const outcome = await makeImages(prompt.text, brief, options);
    if ("error" in outcome) {
      report("image", failed(outcome.error), { unusedPrompt: prompt });
      return;
    }
    report("image", DONE, { ...outcome.shown, saveOutcome: null });
    const save = await uploadToLibrary(outcome.uploadToken, options, report);
    await uploadDemon(save, brief, options, report);
  } catch (error) {
    console.error("The generation run broke off", error);
    // Once the image is there, its prompt is not unused.
    report(current, failed(UNEXPECTED_ERROR_MESSAGE), runs.image.status === "done" ? {} : { unusedPrompt: prompt });
  } finally {
    update({ running: false });
  }
}
