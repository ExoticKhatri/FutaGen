"use server";

import { parseProfileToSave } from "@/lib/dating/server/record";
import { saveDemon } from "@/lib/dating/server/save";
import { UUID_PATTERN } from "@/lib/library/server/ids";
import { isSeed } from "@/lib/profile/looks";
import { MAX_IMAGE_COUNT } from "@/lib/settings/appSettings";
import type { AddedToFeed } from "@/types/dating";

const isImageIds = (value: unknown): value is string[] =>
  Array.isArray(value) && value.length > 0 && value.length <= MAX_IMAGE_COUNT && value.every((id) => typeof id === "string" && UUID_PATTERN.test(id));

/** Splits a saved collage into its photos and uploads them with her profile. The image is read from the library, never from the browser. */
export async function addDemonToFeed(imageIds: unknown, seed: unknown, profile: unknown): Promise<AddedToFeed> {
  const toSave = parseProfileToSave(profile);
  if (!isImageIds(imageIds) || !isSeed(seed) || !toSave) return { photos: [], error: "Her profile or image was not valid, so she is not in the feed." };
  return saveDemon({ imageIds, seed, profile: toSave });
}
