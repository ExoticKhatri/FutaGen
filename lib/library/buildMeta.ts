import { describeBody } from "@/lib/body/prompt";
import type { BodyValues } from "@/lib/body/model";
import type { AppSettings } from "@/lib/settings/appSettings";
import type { TraitTitles } from "@/types/data";
import type { GenerationMeta } from "@/types/library";

interface Labeled {
  id: string;
  label: string;
}

export interface MetaInput {
  seed: string;
  composition: Labeled;
  artStyle: Labeled;
  ratio: Labeled;
  traitTitles: TraitTitles | null;
  body: BodyValues;
  semiPrompt: string;
  prompt: string;
  settings: AppSettings;
}

/** Snapshots the current selection into the metadata that gets saved with each image. */
export function buildGenerationMeta(input: MetaInput): GenerationMeta {
  const { settings } = input;
  return {
    seed: input.seed,
    composition: input.composition,
    artStyle: input.artStyle,
    ratio: input.ratio,
    traits: input.traitTitles ?? {},
    body: {
      values: input.body,
      summary: describeBody(input.body).map(([label, value]) => [label, value]),
    },
    semiPrompt: input.semiPrompt,
    prompt: input.prompt,
    promptEnhanced: input.prompt !== input.semiPrompt,
    promptProvider: settings.promptProvider,
    imageProvider: settings.imageProvider,
  };
}
