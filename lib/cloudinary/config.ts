import "server-only";

export interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

/** Cloud names go straight into URLs, so only the characters Cloudinary itself allows get through. */
const CLOUD_NAME_PATTERN = /^[a-z0-9_-]{1,64}$/i;

/** Returns null when Cloudinary isn't configured, so callers can degrade instead of crash. */
export function getCloudinaryConfig(): CloudinaryConfig | null {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim() ?? "";
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim() ?? "";
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim() ?? "";
  if (!CLOUD_NAME_PATTERN.test(cloudName) || !apiKey || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret };
}

export const NOT_CONFIGURED_MESSAGE =
  "Cloudinary isn't configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET on the server.";

/** Everything this app stores lives under one tag and folder, so the library can find it again. */
export const LIBRARY_TAG = "futagen";
export const IMAGE_FOLDER = "futagen/images";
export const RECORD_FOLDER = "futagen/records";

/** The demons of the feed and their photos. Their own tags keep them out of the library. */
export const PROFILE_TAG = "futagen_profile";
export const PROFILE_FOLDER = "futagen/profiles";
export const PHOTO_TAG = "futagen_photo";
export const PHOTO_FOLDER = "futagen/photos";
/**
 * How the feed shows a photo: sharp on a phone or a card, never the full original. Made at upload, and always
 * as stored (webp), because converting it when it is first opened leaves the card empty for seconds.
 */
export const PHOTO_TRANSFORM = "c_limit,h_1600,q_auto,w_1200";
/** More than a collage ever has, so deleting a demon finds all of them. */
export const MAX_PHOTOS = 10;

/** Where one photo of a demon is stored; `number` starts at 1, her main photo. */
export const photoPublicId = (id: string, number: number): string => `${PHOTO_FOLDER}/${id}-${number}`;

export const API_TIMEOUT_MS = 60_000;
