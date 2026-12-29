import "server-only";
import { getCloudinaryConfig, NOT_CONFIGURED_MESSAGE } from "@/lib/cloudinary/config";
import { deleteLibraryEntry } from "@/lib/cloudinary/delete";
import { reportStorageError } from "@/lib/cloudinary/errors";
import type { DeleteResult } from "@/types/library";
import { profilePageCache } from "@/lib/dating/server/pageCache";
import { checkDeletePin, type PinCheck } from "./deletePin";
import { libraryPageCache } from "./pageCache";
import type { RouteReply } from "./respond";
import { UUID_PATTERN } from "./ids";

const PIN_REFUSALS: Record<Exclude<PinCheck, "ok">, RouteReply<DeleteResult>> = {
  wrong: { status: 403, body: { error: "Wrong PIN.", pinRejected: true } },
  locked: { status: 429, body: { error: "Too many wrong tries. Deleting is locked for 15 minutes." } },
  unconfigured: { status: 503, body: { error: "Deleting is off: no delete PIN is set on the server." } },
};

/** Permanently removes one saved image together with its stored metadata and the demon made from it. Needs the delete PIN. */
export async function removeLibraryEntry(id: string, pin: unknown): Promise<RouteReply<DeleteResult>> {
  const config = getCloudinaryConfig();
  if (!config) return { status: 503, body: { error: NOT_CONFIGURED_MESSAGE } };
  if (!UUID_PATTERN.test(id)) return { status: 400, body: { error: "Invalid image id." } };
  const check = checkDeletePin(pin, process.env.LIBRARY_DELETE_PIN_HASH?.trim());
  if (check !== "ok") return PIN_REFUSALS[check];
  try {
    await deleteLibraryEntry(config, id);
    return { status: 200, body: { error: null } };
  } catch (error: unknown) {
    return { status: 502, body: { error: `Couldn't delete the image. ${reportStorageError("Library delete", error)}` } };
  } finally {
    libraryPageCache.clear();
    profilePageCache.clear();
  }
}
