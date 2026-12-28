import { buildSampleFeed } from "@/lib/dating/sampleFeed";
import type { ProfilesResult } from "@/types/dating";

/**
 * The demons to show, in order. Never rejects. For now they are sample profiles with drawn pictures;
 * real ones only need to replace what is in here.
 */
export async function fetchProfiles(): Promise<ProfilesResult> {
  return { profiles: buildSampleFeed(), error: null };
}
