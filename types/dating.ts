import type { MeterId } from "@/lib/profile/meters";
import type { WrittenProfile } from "@/lib/profile/profile";

export interface ProfilePhoto {
  id: string;
  url: string;
}

/** What a reader sees of a written profile; the AI's private notes stay on the server. */
export type ProfileText = Omit<WrittenProfile, "sheet">;

/** A personality meter that sits at one end, in words. */
export interface ProfileTag {
  meter: MeterId;
  label: string;
}

/** One demon in the feed. */
export interface DatingProfile extends ProfileText {
  id: string;
  /** The first is her main profile picture. */
  photos: readonly ProfilePhoto[];
  tags: readonly ProfileTag[];
}

/** What came of splitting a collage and uploading it with her profile. */
export interface AddedToFeed {
  photos: ProfilePhoto[];
  error: string | null;
}

export interface ProfilesResult {
  profiles: DatingProfile[];
  /** Where the next older demons start, or null when these were the last. */
  nextCursor: string | null;
  error: string | null;
}
