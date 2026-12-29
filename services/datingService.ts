import { addDemonToFeed } from "@/actions/feed";
import type { CharacterProfile } from "@/lib/profile/profile";
import type { AddedToFeed, ProfilesResult } from "@/types/dating";
import { orElse, requestJson, UNREACHABLE_MESSAGE } from "./request";

const PROFILES_URL = "/api/profiles";

/** Goes up whenever a demon may have been added or deleted, so a feed that was loaded before knows it is old. */
let version = 0;
export const feedVersion = (): number => version;
export const markFeedChanged = (): void => {
  version += 1;
};

/** The server carries on without the browser, so she may have arrived. */
const LOST_FEED_MESSAGE = "The connection was lost. She may be in the feed all the same.";

/** Splits a saved image into her photos and uploads them with her profile. Never rejects. */
export async function addToFeed(imageIds: readonly string[], profile: CharacterProfile): Promise<AddedToFeed> {
  const added = await orElse(() => addDemonToFeed(imageIds, profile.character.seed, profile), { photos: [], error: LOST_FEED_MESSAGE });
  markFeedChanged();
  return added;
}

/** One newest-first page of demons; null asks for the first. Never rejects. */
export function fetchProfiles(cursor: string | null): Promise<ProfilesResult> {
  const url = cursor ? `${PROFILES_URL}?cursor=${encodeURIComponent(cursor)}` : PROFILES_URL;
  return orElse(() => requestJson<ProfilesResult>(url), { profiles: [], nextCursor: null, error: UNREACHABLE_MESSAGE });
}
