import type { DeleteResult, LibraryPage, LibraryRecordResult } from "@/types/library";
import { markFeedChanged } from "./datingService";
import { orElse, requestJson, UNREACHABLE_MESSAGE } from "./request";

/**
 * Components reach the saved library through here, never through app/api/* directly.
 * Nothing here rejects: an unreachable server comes back as an ordinary error.
 */

const LIBRARY_URL = "/api/library";
const imageUrl = (id: string) => `${LIBRARY_URL}/${encodeURIComponent(id)}`;

/** One newest-first page; null asks for the first. */
export function fetchLibraryPage(cursor: string | null): Promise<LibraryPage> {
  const url = cursor ? `${LIBRARY_URL}?cursor=${encodeURIComponent(cursor)}` : LIBRARY_URL;
  return orElse(() => requestJson<LibraryPage>(url), { items: [], nextCursor: null, error: UNREACHABLE_MESSAGE });
}

export function fetchLibraryRecord(id: string): Promise<LibraryRecordResult> {
  return orElse(() => requestJson<LibraryRecordResult>(imageUrl(id)), { record: null, error: UNREACHABLE_MESSAGE });
}

/** Also removes the demon who was made from it. */
export async function removeLibraryImage(id: string, pin: string): Promise<DeleteResult> {
  // The PIN goes in the body: addresses end up in logs.
  const init = { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pin }) };
  const result = await orElse(() => requestJson<DeleteResult>(imageUrl(id), init), { error: UNREACHABLE_MESSAGE });
  if (!result.pinRejected) markFeedChanged();
  return result;
}
