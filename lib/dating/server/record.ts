import "server-only";
import { PHOTO_TRANSFORM } from "@/lib/cloudinary/config";
import { transformed } from "@/lib/cloudinary/library";
import { isMeters, standouts } from "@/lib/profile/character";
import type { Meters } from "@/lib/profile/meters";
import { readProfile, type WrittenProfile } from "@/lib/profile/profile";
import type { DatingProfile, ProfilePhoto } from "@/types/dating";
import { isObject } from "@/utils/guards";

/** Bump when the stored shape changes, so old demons can still be read. */
const PROFILE_VERSION = 1;
/** A profile is about 3,000 characters; this only stops something huge from reaching storage. */
const MAX_LENGTH = 20_000;
const STORED_URL = /^https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/[\w./-]+$/;

/** A demon's profile as the browser sends it along with her picture. */
export interface ProfileToSave {
  written: WrittenProfile;
  meters: Meters;
}

export function parseProfileToSave(input: unknown): ProfileToSave | null {
  if (!isObject(input) || !isObject(input.character) || !isMeters(input.character.meters)) return null;
  const written = readProfile(input);
  if (!written || JSON.stringify(written).length > MAX_LENGTH) return null;
  return { written, meters: input.character.meters };
}

/** What is stored of a demon: everything needed to show her, and what she was made from. */
export const toRecord = (id: string, seed: string, createdAt: string, { written, meters }: ProfileToSave, photoUrls: readonly string[]): string =>
  JSON.stringify({ version: PROFILE_VERSION, id, createdAt, seed, meters, ...written, photos: photoUrls });

/** Her photos in the size the feed shows. */
export const toPhotos = (id: string, urls: readonly string[]): ProfilePhoto[] =>
  urls.map((url, i) => ({ id: `${id}-${i + 1}`, url: transformed(url, PHOTO_TRANSFORM) }));

/** A stored file is outside data, so it is checked again; null when it can't be shown. */
export function toDatingProfile(stored: unknown, id: string): DatingProfile | null {
  if (!isObject(stored) || stored.id !== id || !Array.isArray(stored.photos)) return null;
  const written = readProfile(stored);
  const urls = stored.photos.filter((url): url is string => typeof url === "string" && STORED_URL.test(url));
  if (!written || urls.length === 0) return null;
  const { name, age, bio, abilities, kinks, likes, dislikes } = written;
  const tags = isMeters(stored.meters) ? standouts(stored.meters) : [];
  return { id, name, age, bio, abilities, kinks, likes, dislikes, photos: toPhotos(id, urls), tags };
}
