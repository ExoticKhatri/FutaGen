import "server-only";
import { refusedMessage } from "@/lib/ai/failure";
import { missingKeyMessage, resolveApiKey } from "@/lib/ai/keys";
import { DEFAULT_OPENAI_TEXT_MODEL } from "@/lib/ai/prompt/openai";
import { requestAi } from "@/lib/ai/request";
import type { Character } from "./character";
import { CAST_SCHEMA, parseCast, type WrittenProfile } from "./profile";
import { findProblems } from "./check";
import { dealHands, type Hand } from "./deck";
import { buildCastPrompt, buildFixPrompt, SYSTEM_PROMPT } from "./prompt";

interface GroupResult {
  profiles: WrittenProfile[];
  error: string | null;
}

export interface WriteCastResult {
  /** In the order of the cast; null where the AI gave no usable answer. */
  profiles: (WrittenProfile | null)[];
  /** Why some or all are missing. */
  error: string | null;
}

/** Several profiles in one answer take longer than one enhanced prompt. */
const GROUP_TIMEOUT_MS = 150_000;
/** A repair is a bonus, so it is given up sooner. */
const FIX_TIMEOUT_MS = 45_000;
/** Small groups, so each demon gets real attention and a full cast takes no longer than two. */
const GROUP_SIZE = 2;

interface ChatResponse {
  choices?: { message?: { content?: string | null; refusal?: string | null } }[];
}

/** One question to the AI, answered with `count` profiles. */
async function requestProfiles(prompt: string, count: number, timeoutMs: number, apiKey: string): Promise<GroupResult> {
  const { json, error } = await requestAi<ChatResponse>({
    provider: "openai",
    url: "https://api.openai.com/v1/chat/completions",
    apiKey,
    timeoutMs,
    retry: true,
    body: {
      // "medium" reads about the same and makes a full cast take over a minute.
      reasoning_effort: "low",
      model: process.env.OPENAI_MODEL || DEFAULT_OPENAI_TEXT_MODEL,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_schema", json_schema: { name: "cast", strict: true, schema: CAST_SCHEMA } },
    },
  });
  if (error !== null) return { profiles: [], error };

  const message = json?.choices?.[0]?.message;
  if (message?.refusal) return { profiles: [], error: refusedMessage("OpenAI") };
  const profiles = parseCast(message?.content ?? "", count);
  return profiles ? { profiles, error: null } : { profiles: [], error: "OpenAI returned incomplete profiles. Try again." };
}

/** A profile with the cast member it was written for. */
interface Draft {
  character: Character;
  hand: Hand;
  profile: WrittenProfile;
}

/** Repairs one profile. A failed repair is not worth an error: the draft is still a profile. */
async function repair({ character, hand, profile }: Draft, problems: readonly string[], apiKey: string): Promise<WrittenProfile> {
  const { profiles } = await requestProfiles(buildFixPrompt(character, hand, profile, problems), 1, FIX_TIMEOUT_MS, apiKey);
  return profiles.length > 0 ? { ...profiles[0], sheet: profile.sheet, name: profile.name, age: profile.age } : profile;
}

/** How often a profile is sent back at most. */
const REPAIR_ROUNDS = 2;

/** Checks the cast as a whole and has the profiles with problems repaired, until none are left or the rounds are used up. */
async function polish(drafts: readonly Draft[], used: readonly string[], apiKey: string, rounds = REPAIR_ROUNDS): Promise<readonly Draft[]> {
  const profiles = drafts.map((draft) => draft.profile);
  const problems = findProblems(profiles, used);
  if (rounds === 0 || problems.every((list) => list.length === 0)) return drafts;
  const repaired = await Promise.all(drafts.map((draft, i) => (problems[i].length > 0 ? repair(draft, problems[i], apiKey) : draft.profile)));
  // A repair can also make things worse; then the old version stays.
  const better = drafts.map((draft, i) => {
    const after = findProblems(profiles.with(i, repaired[i]), used)[i];
    return after.length < problems[i].length ? { ...draft, profile: repaired[i] } : draft;
  });
  return polish(better, used, apiKey, rounds - 1);
}

/**
 * Writes the cast in groups, all at once. Groups can't see each other, so the hands are dealt over the
 * whole cast, and the finished cast is checked as one: only profiles with problems are sent back.
 * A refused or failed group leaves gaps; the others are kept.
 */
export async function writeCast(cast: readonly Character[], used: readonly string[], clientApiKey?: string): Promise<WriteCastResult> {
  const apiKey = resolveApiKey("openai", clientApiKey);
  if (!apiKey) return { profiles: [], error: missingKeyMessage("openai") };
  const hands = dealHands(cast);
  const starts = Array.from({ length: Math.ceil(cast.length / GROUP_SIZE) }, (_, i) => i * GROUP_SIZE);
  const groups = await Promise.all(
    starts.map((from) => {
      const group = cast.slice(from, from + GROUP_SIZE);
      return requestProfiles(buildCastPrompt(group, hands.slice(from, from + GROUP_SIZE), used), group.length, GROUP_TIMEOUT_MS, apiKey);
    })
  );
  const drafts = cast.flatMap((character, i) => {
    const profile = groups[Math.floor(i / GROUP_SIZE)].profiles[i % GROUP_SIZE];
    return profile ? [{ character, hand: hands[i], profile }] : [];
  });
  const finished = new Map((await polish(drafts, used, apiKey)).map(({ hand, profile }) => [hand, profile]));
  return {
    profiles: hands.map((hand) => finished.get(hand) ?? null),
    error: groups.find((group) => group.error !== null)?.error ?? null,
  };
}
