"use server";

import { isCharacter, MAX_CAST } from "@/lib/profile/character";
import { writeCast, type WriteCastResult } from "@/lib/profile/writeCast";

const MAX_USED = 200;
/** Room for a whole bio. */
const MAX_USED_LENGTH = 320;

/** Keeps the browser's list of used ideas short and on one line each, since it goes into the prompt. */
const cleanUsed = (used: unknown): string[] =>
  Array.isArray(used)
    ? used
        .filter((item): item is string => typeof item === "string")
        .slice(0, MAX_USED)
        .map((item) => item.replace(/\s+/g, " ").trim().slice(0, MAX_USED_LENGTH))
    : [];

/** Writes one profile per character. Nothing is saved. */
export async function writeProfiles(cast: unknown, used: unknown, clientApiKey?: string): Promise<WriteCastResult> {
  if (!Array.isArray(cast) || cast.length < 1 || cast.length > MAX_CAST || !cast.every(isCharacter)) {
    return { profiles: [], error: "Unknown selection." };
  }
  return writeCast(cast, cleanUsed(used), typeof clientApiKey === "string" ? clientApiKey : undefined);
}
