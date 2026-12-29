import { writeProfiles } from "@/actions/profile";
import type { Character } from "@/lib/profile/character";
import { usedIn, type CharacterProfile } from "@/lib/profile/profile";
import { loadApiKey } from "@/lib/settings/apiKeys";
import { UNREADABLE_KEY_MESSAGE } from "./aiService";
import { orElse, UNREACHABLE_MESSAGE } from "./request";

export interface WrittenCast {
  /** In the order asked for, without the ones that failed. */
  profiles: CharacterProfile[];
  /** Why some or all are missing. */
  error: string | null;
}

/** How many of the newest profiles the AI is told not to repeat. */
const REMEMBERED = 10;

/** Writes one profile per character, always with OpenAI. `earlier` is newest first. Never rejects. */
export async function writeCastProfiles(cast: readonly Character[], earlier: readonly CharacterProfile[]): Promise<WrittenCast> {
  const apiKey = await loadApiKey("openai");
  if (apiKey === null) return { profiles: [], error: UNREADABLE_KEY_MESSAGE };
  const result = await orElse(() => writeProfiles(cast, usedIn(earlier.slice(0, REMEMBERED)), apiKey), { profiles: [], error: UNREACHABLE_MESSAGE });
  return { profiles: result.profiles.flatMap((profile, i) => (profile ? [{ ...profile, character: cast[i] }] : [])), error: result.error };
}
