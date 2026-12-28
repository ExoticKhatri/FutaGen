import "server-only";
import { type CloudinaryConfig, API_TIMEOUT_MS, IMAGE_FOLDER, RECORD_FOLDER } from "./config";
import { storageHttpError } from "./errors";
import { basicAuthHeader } from "./signing";

type DeleteOutcome = "deleted" | "not_found" | string;

interface DeleteResponse {
  deleted?: Record<string, DeleteOutcome>;
  error?: { message?: string };
}

async function deleteAsset(
  config: CloudinaryConfig,
  resourceType: "image" | "raw",
  publicId: string
): Promise<DeleteOutcome> {
  const query = `public_ids[]=${encodeURIComponent(publicId)}&invalidate=true`;
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${config.cloudName}/resources/${resourceType}/upload?${query}`,
    { method: "DELETE", headers: { Authorization: basicAuthHeader(config) }, signal: AbortSignal.timeout(API_TIMEOUT_MS) }
  );
  const body = (await response.json().catch(() => ({}))) as DeleteResponse;
  if (!response.ok) throw storageHttpError(response.status, body.error?.message);
  return body.deleted?.[publicId] ?? "not_found";
}

/**
 * Removes a saved image and its metadata record. `id` must already be validated as a UUID.
 * An asset that is already gone counts as deleted, so a retry after a partial failure just finishes the job.
 */
export async function deleteLibraryEntry(config: CloudinaryConfig, id: string): Promise<void> {
  const [image, record] = await Promise.allSettled([
    deleteAsset(config, "image", `${IMAGE_FOLDER}/${id}`),
    deleteAsset(config, "raw", `${RECORD_FOLDER}/${id}.json`),
  ]);
  const failure = [image, record].find((r): r is PromiseRejectedResult => r.status === "rejected");
  if (failure) throw failure.reason;
}
