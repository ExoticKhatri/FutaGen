import "server-only";
import { type CloudinaryConfig, API_TIMEOUT_MS } from "./config";
import { StorageError, storageHttpError } from "./errors";

/** Our JSON files are a few KB of text; anything far beyond that isn't ours. */
const MAX_BYTES = 512 * 1024;

/** Reads a stored JSON file from the CDN; null when it is not JSON. The path must be built from checked parts. */
export async function fetchJson(config: CloudinaryConfig, publicId: string, missing: string): Promise<unknown> {
  const url = `https://res.cloudinary.com/${config.cloudName}/raw/upload/${publicId}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(API_TIMEOUT_MS), cache: "no-store" });
  if (response.status === 404) throw new StorageError(missing, `Nothing stored at ${publicId}`, "missing");
  if (!response.ok) throw storageHttpError(response.status, publicId);
  const text = await response.text();
  if (text.length > MAX_BYTES) throw new StorageError("A saved file can't be read.", `${publicId} is unexpectedly large.`);
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
