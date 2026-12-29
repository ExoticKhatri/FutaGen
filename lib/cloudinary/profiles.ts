import "server-only";
import { type CloudinaryConfig, API_TIMEOUT_MS, PROFILE_FOLDER, PROFILE_TAG } from "./config";
import { StorageError, storageHttpError } from "./errors";
import { fetchJson } from "./rawJson";
import { basicAuthHeader } from "./signing";

/** Few, because each one's own file is read as well; the feed asks for more as it is swiped. */
const PAGE_SIZE = 12;

interface TagResponse {
  resources?: { public_id: string }[];
  next_cursor?: string;
  error?: { message?: string };
}

/** The ids of one newest-first page of demons. Listing by tag shows a new one at once, unlike the search. */
export async function listProfileIds(config: CloudinaryConfig, cursor: string | null): Promise<{ ids: string[]; nextCursor: string | null }> {
  const query = new URLSearchParams({ max_results: String(PAGE_SIZE), direction: "desc", ...(cursor ? { next_cursor: cursor } : {}) });
  const response = await fetch(`https://api.cloudinary.com/v1_1/${config.cloudName}/resources/raw/tags/${PROFILE_TAG}?${query}`, {
    headers: { Authorization: basicAuthHeader(config) },
    signal: AbortSignal.timeout(API_TIMEOUT_MS),
    cache: "no-store",
  });
  const body = (await response.json().catch(() => ({}))) as TagResponse;
  if (response.status === 400 && cursor) throw new StorageError("The list is out of date.", body.error?.message, "expired_cursor");
  if (!response.ok) throw storageHttpError(response.status, body.error?.message);
  const ids = (body.resources ?? []).map(({ public_id }) => public_id.slice(PROFILE_FOLDER.length + 1).replace(/\.json$/, ""));
  return { ids, nextCursor: body.next_cursor ?? null };
}

/** One demon's stored file, unchecked. `id` must already be validated as a UUID. */
export const fetchProfileFile = (config: CloudinaryConfig, id: string): Promise<unknown> =>
  fetchJson(config, `${PROFILE_FOLDER}/${id}.json`, "This profile is gone.");
