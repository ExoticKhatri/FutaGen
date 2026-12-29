import { isObject } from "@/utils/guards";
import type { Character } from "./character";

/** What the AI worked out about her before writing the profile. */
export const SHEET_FIELDS = ["life", "habit", "history", "voice", "role", "angle", "powers"] as const;
export type Sheet = Readonly<Record<(typeof SHEET_FIELDS)[number], string>>;

export interface Ability {
  name: string;
  /** Her telling him what she does to him with it. */
  use: string;
}

export interface WrittenProfile {
  sheet: Sheet;
  name: string;
  /** In years; demons are centuries old. */
  age: number;
  bio: string;
  /** Three powers that come from her body. */
  abilities: readonly Ability[];
  /** The first is the one her bio is about. */
  kinks: readonly string[];
  likes: readonly string[];
  dislikes: readonly string[];
}

/** A written profile with the character it was written for. */
export interface CharacterProfile extends WrittenProfile {
  character: Character;
}

const TEXT = { type: "string" } as const;
const LIST = { type: "array", items: TEXT } as const;

const strictObject = (properties: Record<string, unknown>) => ({
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});

/** The answer's shape. The sheet comes first, so she is thought out before she is written. */
export const CAST_SCHEMA = strictObject({
  profiles: {
    type: "array",
    items: strictObject({
      sheet: strictObject(Object.fromEntries(SHEET_FIELDS.map((field) => [field, TEXT]))),
      name: TEXT,
      age: { type: "integer" },
      bio: TEXT,
      abilities: { type: "array", items: strictObject({ name: TEXT, use: TEXT }) },
      kinks: LIST,
      likes: LIST,
      dislikes: LIST,
    }),
  },
});

const readText = (value: unknown): string => (typeof value === "string" ? value.trim() : "");
const readList = (value: unknown): string[] => (Array.isArray(value) ? value.map(readText).filter(Boolean) : []);

/** Below this she would not be the centuries-old demon every profile promises. */
const MIN_AGE = 200;

const readAge = (value: unknown): number => (typeof value === "number" && Number.isInteger(value) && value >= MIN_AGE ? value : 0);

const readAbilities = (value: unknown): Ability[] =>
  (Array.isArray(value) ? value : [])
    .filter(isObject)
    .map((item) => ({ name: readText(item.name), use: readText(item.use) }))
    .filter((item) => item.name && item.use);

/** Reads a profile that came from outside; null unless it is complete. */
export function readProfile(value: unknown): WrittenProfile | null {
  if (!isObject(value)) return null;
  const sheet = isObject(value.sheet) ? value.sheet : {};
  const profile = {
    sheet: Object.fromEntries(SHEET_FIELDS.map((field) => [field, readText(sheet[field])])) as Sheet,
    name: readText(value.name),
    age: readAge(value.age),
    bio: readText(value.bio),
    abilities: readAbilities(value.abilities),
    kinks: readList(value.kinks),
    likes: readList(value.likes),
    dislikes: readList(value.dislikes),
  };
  const lists = [profile.abilities, profile.kinks, profile.likes, profile.dislikes];
  const complete = profile.name && profile.age && profile.bio && lists.every((list) => list.length > 0);
  return complete ? profile : null;
}

/** Reads the AI's answer; null unless there is one complete profile per character, since they are matched by order. */
export function parseCast(content: string, count: number): WrittenProfile[] | null {
  try {
    const answer: unknown = JSON.parse(content);
    if (!isObject(answer) || !Array.isArray(answer.profiles) || answer.profiles.length !== count) return null;
    const profiles = answer.profiles.map(readProfile);
    return profiles.every((p) => p !== null) ? profiles : null;
  } catch {
    return null;
  }
}

/** The parts of earlier profiles that new ones must not repeat. */
export const usedIn = (profiles: readonly WrittenProfile[]): string[] =>
  profiles.flatMap((p) => [p.name, p.bio, ...p.abilities.map((a) => `${a.name}: ${a.use}`), ...p.kinks, p.sheet.life, p.sheet.habit, ...p.likes, ...p.dislikes]).filter(Boolean);
