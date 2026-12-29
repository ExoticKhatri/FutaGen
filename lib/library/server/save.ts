import "server-only";
import { randomUUID } from "node:crypto";
import { getCloudinaryConfig, NOT_CONFIGURED_MESSAGE, type CloudinaryConfig } from "@/lib/cloudinary/config";
import { reportStorageError, StorageError } from "@/lib/cloudinary/errors";
import { uploadImage, uploadRecord } from "@/lib/cloudinary/upload";
import type { GeneratedImage } from "@/types/ai";
import { libraryPageCache } from "./pageCache";
import { LIBRARY_RECORD_VERSION, type GenerationMeta, type GenerationRecord, type SaveOutcome } from "@/types/library";

const ALLOWED_MIME_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_IMAGE_BYTES = 20 * 1024 * 1024;

interface BatchInfo {
  batchId: string;
  batchSize: number;
  createdAt: string;
}

/** Uploads one image, then the JSON record that describes it. The image alone is still a usable library entry. */
async function saveOne(
  config: CloudinaryConfig,
  id: string,
  image: GeneratedImage,
  index: number,
  meta: GenerationMeta,
  batch: BatchInfo
): Promise<void> {
  if (!ALLOWED_MIME_TYPES.has(image.mimeType)) throw new StorageError("Unsupported image type.", `Unsupported image type: ${image.mimeType}`);
  const bytes = Buffer.from(image.imageBase64, "base64");
  if (bytes.length === 0 || bytes.length > MAX_IMAGE_BYTES) throw new StorageError("Image is empty or too large to save.");

  const uploaded = await uploadImage(config, id, bytes, image.mimeType, {
    id,
    seed: meta.seed,
    style: meta.artStyle.label,
    framing: meta.framing.label,
    ratio: meta.ratio.label,
    created: batch.createdAt,
    batch: batch.batchId,
  });

  const record: GenerationRecord = {
    ...meta,
    version: LIBRARY_RECORD_VERSION,
    id,
    batchId: batch.batchId,
    index,
    batchSize: batch.batchSize,
    createdAt: batch.createdAt,
    image: uploaded,
  };
  await uploadRecord(config, id, JSON.stringify(record));
}

/** Saves every image of one generation in parallel. Never throws — generation must not fail because saving did. */
export async function saveGeneration(images: GeneratedImage[], meta: GenerationMeta | null): Promise<SaveOutcome> {
  if (images.length === 0) return { saved: 0, error: null };
  if (!meta) return { saved: 0, error: "Not saved: the generation details were invalid." };
  const config = getCloudinaryConfig();
  if (!config) return { saved: 0, error: NOT_CONFIGURED_MESSAGE };

  const batch: BatchInfo = { batchId: randomUUID(), batchSize: images.length, createdAt: new Date().toISOString() };
  const ids = images.map(() => randomUUID());
  const results = await Promise.allSettled(images.map((image, index) => saveOne(config, ids[index], image, index, meta, batch)));

  // Even a failed save can have stored its image, so the list is always asked for again.
  libraryPageCache.clear();

  const failures = results.filter((r): r is PromiseRejectedResult => r.status === "rejected");
  const saved = results.length - failures.length;
  const error = failures.length > 0 ? reportStorageError("Library save", failures[0].reason) : null;
  return { saved, error, ids: ids.filter((_, i) => results[i].status === "fulfilled") };
}
