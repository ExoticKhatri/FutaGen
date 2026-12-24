import type { BodyValues } from "@/lib/body/model";
import type { AiProvider } from "@/lib/settings/appSettings";
import type { TraitTitles } from "@/types/data";

/** Bump when the stored record shape changes, so old records can still be read. */
export const LIBRARY_RECORD_VERSION = 1;

interface Labeled {
  id: string;
  label: string;
}

/**
 * Everything the client knows about one generation — enough to read it back
 * and to rebuild it (seed + composition + style + ratio reproduce the semi prompt).
 */
export interface GenerationMeta {
  seed: string;
  composition: Labeled;
  artStyle: Labeled;
  ratio: Labeled;
  /** Resolved trait titles per category (special traits are a list). */
  traits: TraitTitles;
  /** The raw seed-stored body values plus the readable label/value rows shown in the UI. */
  body: { values: BodyValues; summary: [label: string, value: string][] };
  /** The prompt assembled from the traits, before AI enhancement. */
  semiPrompt: string;
  /** The exact prompt the image model received. */
  prompt: string;
  /** False when enhancement failed and the semi prompt was sent as-is. */
  promptEnhanced: boolean;
  promptProvider: AiProvider;
  imageProvider: AiProvider;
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
  url: string;
  thumbUrl: string;
  width: number;
  height: number;
  seed: string;
  artStyle: string;
  composition: string;
  ratio: string;
}

export interface LibraryPage {
  items: LibraryItem[];
  nextCursor: string | null;
  error: string | null;
}

export interface LibraryRecordResult {
  record: GenerationRecord | null;
  error: string | null;
}

/** How many of a generation's images reached the library. */
export interface SaveOutcome {
  saved: number;
  error: string | null;
}

export interface DeleteResult {
  error: string | null;
}
