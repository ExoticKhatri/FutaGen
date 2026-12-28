import "server-only";
import { getCloudinaryConfig, NOT_CONFIGURED_MESSAGE } from "@/lib/cloudinary/config";
import { reportStorageError, StorageError } from "@/lib/cloudinary/errors";
import { fetchRecord, searchLibrary } from "@/lib/cloudinary/library";
import type { LibraryPage, LibraryRecordResult } from "@/types/library";
import { libraryPageCache } from "./pageCache";
import type { RouteReply } from "./respond";
import { CURSOR_PATTERN, UUID_PATTERN } from "./ids";

/** One newest-first page of saved images; pass the previous page's `nextCursor` for the next one. */
export async function readLibraryPage(cursor: string | null): Promise<RouteReply<LibraryPage>> {
  const refuse = (status: RouteReply<unknown>["status"], error: string) => ({ status, body: { items: [], nextCursor: null, error } });

  const config = getCloudinaryConfig();
  if (!config) return refuse(503, NOT_CONFIGURED_MESSAGE);
  if (cursor !== null && !CURSOR_PATTERN.test(cursor)) return refuse(400, "Invalid page cursor.");
  try {
    const page = await libraryPageCache.get(cursor, () => searchLibrary(config, cursor));
    return { status: 200, body: { ...page, error: null } };
  } catch (error: unknown) {
    if (error instanceof StorageError && error.kind === "expired_cursor") {
      return { status: 410, body: { items: [], nextCursor: null, error: error.reason, expired: true } };
    }
    return refuse(502, `Couldn't load the library. ${reportStorageError("Library list", error)}`);
  }
}

/** The full saved details (prompts, traits, body, settings) of one image. */
export async function readLibraryRecord(id: string): Promise<RouteReply<LibraryRecordResult>> {
  const refuse = (status: RouteReply<unknown>["status"], error: string) => ({ status, body: { record: null, error } });

  const config = getCloudinaryConfig();
  if (!config) return refuse(503, NOT_CONFIGURED_MESSAGE);
  if (!UUID_PATTERN.test(id)) return refuse(400, "Invalid image id.");
  try {
    return { status: 200, body: { record: await fetchRecord(config, id), error: null } };
  } catch (error: unknown) {
    if (error instanceof StorageError && error.kind === "missing") return refuse(404, error.reason);
    return refuse(502, reportStorageError("Library record", error));
  }
}
