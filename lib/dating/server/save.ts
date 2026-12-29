import "server-only";
import { getCloudinaryConfig, NOT_CONFIGURED_MESSAGE, type CloudinaryConfig } from "@/lib/cloudinary/config";
import { reportStorageError } from "@/lib/cloudinary/errors";
import { fetchLibraryImage } from "@/lib/cloudinary/library";
import { uploadPhoto, uploadProfile } from "@/lib/cloudinary/upload";
import { cropPhotos } from "@/lib/collage/cropPhotos";
import { PHOTO_COUNTS } from "@/lib/profile/photoPlan";
import type { AddedToFeed } from "@/types/dating";
import { profilePageCache } from "./pageCache";
import { toPhotos, toRecord, type ProfileToSave } from "./record";

export interface NewDemon {
  /** Library ids of the images that show her. She gets the id of the one she is cut from, so both are deleted together. */
  imageIds: readonly string[];
  seed: string;
  profile: ProfileToSave;
}

async function cut(bytes: Buffer): Promise<Buffer[]> {
  try {
    return await cropPhotos(bytes, "webp");
  } catch (error: unknown) {
    console.error("Cutting a collage failed:", error instanceof Error ? error.message : "Unknown error");
    return [];
  }
}

/** The photos of the first image that can be told apart. Several images of one run show the same demon, so one is enough. */
async function firstCut(config: CloudinaryConfig, imageIds: readonly string[]): Promise<{ id: string; photos: Buffer[] } | null> {
  for (const id of imageIds) {
    const photos = await cut(await fetchLibraryImage(config, id));
    if (PHOTO_COUNTS.some((count) => count === photos.length)) return { id, photos };
  }
  return null;
}

/** Splits her collage, stores the photos and then her profile, which puts her in the feed. Never throws. */
export async function saveDemon({ imageIds, seed, profile }: NewDemon): Promise<AddedToFeed> {
  const config = getCloudinaryConfig();
  if (!config) return { photos: [], error: NOT_CONFIGURED_MESSAGE };
  try {
    const found = await firstCut(config, imageIds);
    if (!found) return { photos: [], error: `The image couldn't be split into ${PHOTO_COUNTS[0]} to ${PHOTO_COUNTS[PHOTO_COUNTS.length - 1]} photos, so she is not in the feed.` };
    const { id, photos } = found;
    const stored = await Promise.all(photos.map((bytes, i) => uploadPhoto(config, id, i + 1, bytes, "image/webp")));
    const urls = stored.map(({ url }) => url);
    await uploadProfile(config, id, toRecord(id, seed, new Date().toISOString(), profile, urls));
    return { photos: toPhotos(id, urls), error: null };
  } catch (error: unknown) {
    return { photos: [], error: `She is not in the feed. ${reportStorageError("Saving a demon", error)}` };
  } finally {
    profilePageCache.clear();
  }
}
