import { useCallback, useState } from "react";
import type { OutputImage } from "@/components/view/OutputTab";
import type { BodyValues } from "@/lib/body/model";
import { buildGenerationMeta } from "@/lib/library/buildMeta";
import { withRequirements, type PromptRequirements } from "@/lib/prompt/rules";
import type { ResolvedSelection } from "@/lib/selection";
import type { AppSettings } from "@/lib/settings/appSettings";
import { generateImages, generatePrompt } from "@/services/aiService";
import type { TraitTitles } from "@/types/data";
import type { LogEntry } from "@/types/logs";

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
  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  const pushLog = useCallback((message: string, level: LogEntry["level"] = "info", prompt?: string) => {
    setLogs((prev) => [...prev, { id: crypto.randomUUID(), message, level, timestamp: Date.now(), prompt }]);
  }, []);

  // Returns the enhanced prompt on success, or null on failure — never relies on
  // React state having flushed, so the caller can chain straight into image generation.
  const runPromptGeneration = useCallback(
    async ({ semiPrompt, requirements }: GenerationInput): Promise<string | null> => {
      setIsGeneratingPrompt(true);
      const result = await generatePrompt(semiPrompt, settings);
      setIsGeneratingPrompt(false);

      if (result.error || !result.prompt) {
        pushLog(`Prompt generation failed: ${result.error ?? "empty prompt"}`, "error", semiPrompt);
        return null;
      }
      pushLog("Prompt generated");
      // The enhancer can still drop a rule while rewriting, so the key ones are restated in code.
      return withRequirements(result.prompt, requirements);
    },
    [settings, pushLog]
  );

  const runImageGeneration = useCallback(
    async (prompt: string, input: GenerationInput) => {
      setIsGeneratingImage(true);
      setImageError(null);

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
        setImageError(result.error);
        pushLog(`Image generation failed: ${result.error}`, "error", prompt);
      } else {
        setImages(result.images);
        pushLog(`Image generated (${result.images.length})`);
        if (result.save.error) {
          pushLog(`Library: saved ${result.save.saved}/${result.images.length} — ${result.save.error}`, "error");
        } else {
          pushLog(`Saved ${result.save.saved} image(s) to the library`);
        }
      }
      setIsGeneratingImage(false);
    },
    [settings, pushLog]
  );

  // Prompt first, then its fresh result straight into image generation
  // (falling back to the semi prompt if enhancement failed).
  const generate = useCallback(
    async (input: GenerationInput) => {
      const finalPrompt = await runPromptGeneration(input);
      await runImageGeneration(finalPrompt ?? input.semiPrompt, input);
    },
    [runPromptGeneration, runImageGeneration]
  );

  return {
    logs,
    images,
    imageError,
    isGeneratingPrompt,
    isGeneratingImage,
    isGenerating: isGeneratingPrompt || isGeneratingImage,
    generate,
  };
}
