import type { BodyValues } from "@/lib/body/model";
import type { ArtStyleId } from "@/lib/options/artStyles";
import type { FramingId } from "@/lib/options/framing";
import type { BackgroundId } from "@/lib/options/background";
import type { ModeId } from "@/lib/options/mode";
import type { Choice } from "@/types/choice";
import type { LabelledRow } from "@/types/row";
import type { AiProvider } from "@/lib/settings/providers";
import type { TraitTitles } from "@/types/traits";

/** Bump when the stored record shape changes, so old records can still be read. */
export const LIBRARY_RECORD_VERSION = 1;

/**
 * Everything saved about one generation — enough to read it back
 * and to rebuild it (mode + background + seed + framing + style + ratio reproduce the semi prompt).
 */
export interface GenerationMeta {
  seed: string;
  /** Missing on images saved before there were modes; those are simple ones. */
  mode?: Choice;
  /** Only in a mode where the user picks it, and missing on images saved before that was possible. */
  background?: Choice;
  framing: Choice;
  artStyle: Choice;
  ratio: Choice;
  /** Resolved trait titles per category (special traits are a list). */
  traits: TraitTitles;
  /** The raw seed-stored body values plus the readable label/value rows shown in the UI. */
  body: { values: BodyValues; summary: readonly LabelledRow[] };
  /** The prompt assembled from the traits, before AI enhancement. */
  semiPrompt: string;
  /** The exact prompt the image model received. */
  prompt: string;
  /** False when enhancement failed and the semi prompt was sent as-is. */
  promptEnhanced: boolean;
  promptProvider: AiProvider;
  imageProvider: AiProvider;
}

/** The part only the browser knows. The server works out the rest from the seed and from what it really used. */
export interface GenerationDetails {
  seed: string;
  mode: ModeId;
  /** Needed only in a mode where the user picks it. */
  background?: BackgroundId;
  framingId: FramingId;
  artStyleId: ArtStyleId;
  semiPrompt: string;
  promptProvider: AiProvider;
}

export interface StoredImageInfo {
  publicId: string;
  url: string;
  width: number;
  height: number;
  bytes: number;
  format: string;
}

/** The JSON document stored next to each saved image. */
export interface GenerationRecord extends GenerationMeta {
  version: number;
  id: string;
  /** Shared by every image produced by the same Generate press. */
  batchId: string;
  /** Position within the batch, from 0. */
  index: number;
  batchSize: number;
  /** ISO 8601, UTC. */
  createdAt: string;
  image: StoredImageInfo;
}

/** What the Library grid needs per image — small enough to list a page in one call. */
export interface LibraryItem {
  id: string;
  createdAt: string;
  /** The full original. */
  url: string;
  thumbUrl: string;
  previewUrl: string;
  /** Saves the original instead of opening it. */
  downloadUrl: string;
  width: number;
  height: number;
  seed: string;
  artStyle: string;
  framing: string;
  ratio: string;
}

export interface LibraryPage {
  items: LibraryItem[];
  nextCursor: string | null;
  error: string | null;
  /** The cursor is no longer valid, so the list has to be loaded from the top again. */
  expired?: boolean;
}

export interface LibraryRecordResult {
  record: GenerationRecord | null;
  error: string | null;
}

/** How many of a generation's images reached the library. */
export interface SaveOutcome {
  saved: number;
  error: string | null;
  /** The library ids of the images that were saved. */
  ids?: string[];
}

export interface DeleteResult {
  error: string | null;
  /** The PIN was not accepted, so a remembered one should be forgotten. */
  pinRejected?: boolean;
}
