import "server-only";
import { getCloudinaryConfig, NOT_CONFIGURED_MESSAGE, type CloudinaryConfig } from "@/lib/cloudinary/config";
import { reportStorageError } from "@/lib/cloudinary/errors";
import { fetchProfileFile, listProfileIds } from "@/lib/cloudinary/profiles";
import { CURSOR_PATTERN, UUID_PATTERN } from "@/lib/library/server/ids";
import type { RouteReply } from "@/lib/library/server/respond";
import type { DatingProfile, ProfilesResult } from "@/types/dating";
import { profilePageCache, type ProfilePage } from "./pageCache";
import { toDatingProfile } from "./record";

/** One demon, or null when her file is damaged or was just deleted: she is left out, the others are shown. */
async function loadOne(config: CloudinaryConfig, id: string): Promise<DatingProfile | null> {
  try {
    return toDatingProfile(await fetchProfileFile(config, id), id);
  } catch (error: unknown) {
    reportStorageError("Loading a profile", error);
    return null;
  }
}

async function loadPage(config: CloudinaryConfig, cursor: string | null): Promise<ProfilePage> {
  const { ids, nextCursor } = await listProfileIds(config, cursor);
  const profiles = await Promise.all(ids.filter((id) => UUID_PATTERN.test(id)).map((id) => loadOne(config, id)));
  return { profiles: profiles.filter((profile) => profile !== null), nextCursor };
}

/** One newest-first page of demons; pass the previous page's `nextCursor` for the next one. */
export async function readProfiles(cursor: string | null): Promise<RouteReply<ProfilesResult>> {
  const refuse = (status: RouteReply<unknown>["status"], error: string) => ({ status, body: { profiles: [], nextCursor: null, error } });

  const config = getCloudinaryConfig();
  if (!config) return refuse(503, NOT_CONFIGURED_MESSAGE);
  if (cursor !== null && !CURSOR_PATTERN.test(cursor)) return refuse(400, "Invalid page cursor.");
  try {
    const page = await profilePageCache.get(cursor, () => loadPage(config, cursor));
    return { status: 200, body: { ...page, error: null } };
  } catch (error: unknown) {
    return refuse(502, `Couldn't load the profiles. ${reportStorageError("Profile list", error)}`);
  }
}
