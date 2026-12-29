import { PHRASES, type PhraseGroup } from "./phrases";
import { shuffled, type Random } from "./random";
import { WORDS, type WordGroup } from "./words";

/** How many of each kind one demon gets. Nobody in a cast shares any, so every list must hold a full cast's worth. */
export const WORDS_EACH: Readonly<Record<WordGroup, number>> = {
  herCock: 3, herBody: 2, hisHole: 5, hisDick: 3, hisBody: 3, hisNames: 2, herNames: 1, acts: 4, oral: 3, swears: 3,
};
export const PHRASES_EACH = 4;

/** One demon's own way of talking dirty. */
export interface DirtyTalk {
  words: Readonly<Record<WordGroup, readonly string[]>>;
  phrases: readonly string[];
}

export const WORD_GROUPS = Object.keys(WORDS) as WordGroup[];

/** Moods about his mouth. One phrase of every hand comes from these, or most demons would only ever talk about fucking. */
const ORAL_MOODS: ReadonlySet<string> = new Set<PhraseGroup>(["mouth", "blowjobs"]);

/** Shuffled moods laid out in turn, so one demon's phrases all come from different moods. */
function mixedPhrases(random: Random): string[] {
  const moods = shuffled(Object.entries(PHRASES).filter(([mood]) => !ORAL_MOODS.has(mood)), random).map(([, mood]) => shuffled(mood, random));
  const longest = Math.max(...moods.map((mood) => mood.length));
  return Array.from({ length: longest }, (_, i) => moods.flatMap((mood) => mood.slice(i, i + 1))).flat();
}

/** Words and phrases for `count` demons, all different. */
export function dealDirtyTalk(count: number, random: Random = Math.random): DirtyTalk[] {
  const decks = Object.fromEntries(WORD_GROUPS.map((group) => [group, shuffled(WORDS[group], random)])) as Record<WordGroup, string[]>;
  const phrases = mixedPhrases(random);
  const oral = shuffled([...PHRASES.mouth, ...PHRASES.blowjobs], random);
  const slice = (items: readonly string[], each: number, i: number) => items.slice(i * each, (i + 1) * each);
  return Array.from({ length: count }, (_, i) => ({
    words: Object.fromEntries(WORD_GROUPS.map((group) => [group, slice(decks[group], WORDS_EACH[group], i)])) as Record<WordGroup, string[]>,
    phrases: [oral[i], ...slice(phrases, PHRASES_EACH - 1, i)],
  }));
}
