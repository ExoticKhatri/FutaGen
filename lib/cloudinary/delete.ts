import "server-only";
import { type CloudinaryConfig, API_TIMEOUT_MS, IMAGE_FOLDER, MAX_PHOTOS, photoPublicId, PROFILE_FOLDER, RECORD_FOLDER } from "./config";
import { storageHttpError } from "./errors";
import { basicAuthHeader } from "./signing";

interface DeleteResponse {
  error?: { message?: string };
}

/** Deletes up to 100 files at once. Ones that don't exist are no error. */
async function deleteAssets(
  config: CloudinaryConfig,
  resourceType: "image" | "raw",
  publicIds: readonly string[]
): Promise<void> {
  const query = [...publicIds.map((publicId) => `public_ids[]=${encodeURIComponent(publicId)}`), "invalidate=true"].join("&");
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${config.cloudName}/resources/${resourceType}/upload?${query}`,
    { method: "DELETE", headers: { Authorization: basicAuthHeader(config) }, signal: AbortSignal.timeout(API_TIMEOUT_MS) }
  );
  const body = (await response.json().catch(() => ({}))) as DeleteResponse;
  if (!response.ok) throw storageHttpError(response.status, body.error?.message);
}

/**
 * Removes a saved image and its metadata record, and the demon of the feed that was made from it. `id` must already be validated as a UUID.
 * An asset that is already gone counts as deleted, so a retry after a partial failure just finishes the job.
 */
export async function deleteLibraryEntry(config: CloudinaryConfig, id: string): Promise<void> {
  const photos = Array.from({ length: MAX_PHOTOS }, (_, i) => photoPublicId(id, i + 1));
  const results = await Promise.allSettled([
    deleteAssets(config, "image", [`${IMAGE_FOLDER}/${id}`, ...photos]),
    deleteAssets(config, "raw", [`${RECORD_FOLDER}/${id}.json`, `${PROFILE_FOLDER}/${id}.json`]),
  ]);
  const failure = results.find((r): r is PromiseRejectedResult => r.status === "rejected");
  if (failure) throw failure.reason;
}
