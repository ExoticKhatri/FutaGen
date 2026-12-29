import { DIRTY, isDirtyLine } from "./dirtyLine";
import { PHRASES } from "./phrases";
import type { WrittenProfile } from "./profile";
import { WORDS } from "./words";

/** Everything a reader sees, one line each. The private sheet is left out. */
export const shownLines = ({ bio, abilities, kinks, likes, dislikes }: WrittenProfile): string[] =>
  [bio, ...abilities.flatMap((a) => [a.name, a.use]), ...kinks, ...likes, ...dislikes];

const SWEAR = /\b(?:\w*fuck\w*|\w*shit\w*|\w*damn\w*|bitch\w*|bastard|\w*ass|asshole|hell|crap\w*|piss\w*)\b/gi;

const count = (pattern: RegExp, text: string): number => text.match(pattern)?.length ?? 0;

/** A clean profile is the most common failure, so these are floors, not targets. */
const MIN_DIRTY = 10;
const MIN_SWEARS = 3;
const MIN_DIRTY_KINKS = 2;
/** "Men who…" is the lazy way to write a like. */
const LAZY_TASTE = /^(?:a |the )?(?:m[ae]n|femboys?|guys?|people|someone|anyone) (?:who|that)\b/i;
const MAX_LAZY = 2;
/** She does it, he gets it: "getting spanked" reads as done to her. */
const DONE_TO_HER = /^(?:getting|being) (?!you)/i;
const ABOUT_HIM = /\b(?:his|him|he)\b/i;
const MAX_ABOUT_HIM = 2;

/** What no line may contain: first the fixed relation, then habits of the AI. Each with what the fixing AI is told. */
const SLIPS: readonly (readonly [RegExp, string])[] = [
  [/\bmy (?:[\w-]+ ){0,2}(?:hole|pussy|asspussy|clitty)\b/i, "She talks about her own hole. She fucks, he is the one with the hole: make it his (your)."],
  [
    /\bmy (?:[\w-]+ ){0,2}(?:little|tiny|cute|useless) (?:[\w-]+ )?(?:cock|dick|balls)\b/i,
    "She calls her own cock small. Small is his. Make it his (your), unless it is plainly sarcasm about how huge hers is.",
  ],
  [/\byour (?:[\w-]+ ){0,2}(?:big|huge|fat|massive|monster) (?:cock|dick|balls)\b/i, "She calls his cock big. His is little, hers is big."],
  [/\bboys?\b|\blittle girl/i, "She calls him a boy or a girl. He is an adult: use femboy, guy or one of her names for him."],
  [/\b(?:gentle)?m[ae]n\b/i, "It says man or men. Say guy, femboy or one of her names for him instead."],
  [/\b(?:bab(?:y|ies)|child\w*|kids?|teen\w*|pregnan\w*|school\w*|daddy)\b/i, "It mentions babies, children, pregnancy, school or daddy. Take that out."],
  [
    /, (?:you )?(?:(?:dumb|gorgeous|stupid) )?(?:asshole|jackass|bastard|motherfucker|son of a bitch|dickhead|shithead|dipshit|dumb-?ass|smart-?ass)(?=[.!?,]|$)/i,
    "An insult is hung on the end of a line. Cut it, or call him something that shows she wants him.",
  ],
  [/\b(?:please stop|stop it|let me go|(?:beg|begs|begged|begging|scream|screamed|screaming)(?: for)?(?: me)? to stop|pass(?:es|ed|ing)? out|unconscious|against your will)\b/i, "It sounds as if he does not want it. He wants all of it, awake and eager."],
  [/\bblush\w*/i, "Everybody mentions blushing. Show what his body or his voice does instead."],
];

/** Words too common to be a repeated idea. */
const PLAIN = new Set(
  ("about after again always another around away back because been before being between both could does doing done don't down each even every everything from getting give gets going have hear here i'll i'm into it's just keep keeping know " +
    "last left like little long look make makes making more much myself need never next night nobody only other over pretty right said same says should somebody some still take takes taking tell than that that's their them then there these they thing this through till " +
    "time under until very want wants watch watching wearing well were what when where while who's will with without would you'll you're your yourself femboy femboys finish inside whole people anyone good having real really first turn turns mouth body legs lap " +
    "hands hand home hard open goes comes come begging beg order orders exactly face voice call against deep deeper harder longer onto drive hip thigh waist while calls start stuff inch cheek cheeks hold second filthy days shake full feel asking letting putting feel tight close talk sweetheart fucking").split(" ")
);

const wordsOf = (text: string): string[] => text.toLowerCase().replace(/’/g, "'").match(/[a-z][a-z'-]*/g) ?? [];

/** Roughly the same word whatever its ending: blush, blushes, blushing. */
const stem = (word: string): string => word.replace(/'s$/, "").replace(/(?:ing|ed|es|s|e)$/, "").replace(/([bgmnpt])\1$/, "$1");
const PLAIN_STEMS = new Set([...PLAIN].map(stem));
const isTelling = (word: string): boolean => word.length >= 4 && !PLAIN_STEMS.has(stem(word)) && !isDirtyLine(word);
/** How far apart two words may stand and still make one saying. */
const SAYING_SPAN = 4;

/**
 * Pairs of telling words close together, as stems, so "forgets his own name" and "forget your name" are one
 * saying while "when i cum" is none. Maps each to how it was put.
 */
function sayings(lines: readonly string[]): Map<string, string> {
  return new Map(
    lines.flatMap((line) => {
      const words = wordsOf(line);
      return words.flatMap((word, i) =>
        !isTelling(word)
          ? []
          : words.slice(i + 1, i + SAYING_SPAN).flatMap((next, gap) =>
              isTelling(next) ? [[`${stem(word)} ${stem(next)}`, words.slice(i, i + gap + 2).join(" ")] as const] : []
            )
      );
    })
  );
}

const ideas = (lines: readonly string[]): Map<string, string> => new Map(lines.flatMap(wordsOf).filter(isTelling).map((word) => [stem(word), word]));

/** Library phrases are examples; a run of this many words from one is a copy. */
const COPIED_RUN = 6;
const runs = (line: string): string[] => {
  const words = wordsOf(line);
  return words.slice(COPIED_RUN - 1).map((_, i) => words.slice(i, i + COPIED_RUN).join(" "));
};
const LIBRARY_RUNS = new Set(Object.values(PHRASES).flat().flatMap(runs));
const copied = (lines: readonly string[]): string[] => lines.filter((line) => runs(line).some((run) => LIBRARY_RUNS.has(run)));

/** The two ways an ability turns into a formula. */
const MORE_AND_MORE = /\b(?:the (?:more|longer|harder|farther|further)|every (?:time|\w+) (?:you|makes|pulls))\b/i;
const GRABBING = /\b(?:wrap\w*|coil\w*|cinch\w*|clamp\w*|curl\w*|wind\w* around|tighte[rn]\w*|squeez\w*|pins? you|locks? your)\b/i;

/** So many profiles may share a word before the next one has to drop it. */
const MAX_SHARED = 2;
/** More than this at once only confuses the fix. */
const MAX_REPEATS = 8;

/** What this profile shares with more than `allowed` earlier ones, in its own words. */
const repeats = (own: ReadonlyMap<string, string>, earlier: readonly ReadonlyMap<string, string>[], allowed: number): string[] =>
  [...own].flatMap(([key, text]) => (earlier.filter((said) => said.has(key)).length > allowed ? [text] : []));

/** His mouth on her. Kissing doesn't count. */
const ORAL = /\b(?:blowjobs?|blow(?:ing)? me|(?:sloppy|give me|giving me|good) head|suck(?:s|ed|ing)?|deepthroat\w*|throats?|gag(?:s|ging)?|chok(?:e|es|ing) on|swallow\w*|facefuck\w*|cocksuck\w*|mouth(?:ful)?)\b/i;
/** Her inside him. The swear word is left out: "fucking" counts only with him after it. */
const FUCKING = /\b(?:(?:fuck|rail|pound|plow|drill|hammer|wreck|stretch|stuff|fill)(?:s|ed|ing)? (?:you|your)\b|thrust\w*|(?:in|inside|around|up) your (?:[\w-]+ ){0,3}(?:hole|ass|\w*pussy|pucker|rim|guts)\b)/i;
const MIN_ORAL = 3;
/** Among the bio, the abilities and the kinks. */
const MAX_FUCKING = 3;

/** The library's names for their bodies. One of these in two lines is what a reader notices first. */
const NAMES_FOR_BODIES = [...new Set([...WORDS.herCock, ...WORDS.herBody, ...WORDS.hisHole, ...WORDS.hisDick, ...WORDS.hisBody, ...WORDS.hisNames])].filter((name) => name !== "cock" && name !== "dick");
/** Ordinary words such as "ass" or "little dick" may come back once or twice; a special one may not. */
const allowedLines = (name: string): number => {
  // Every profile has a blowjob in it, and there are few plain words for where it happens.
  if (name === "mouth") return 4;
  if (!name.includes(" ")) return 3;
  return /^little (?:cock|dick)$/.test(name) ? 2 : 1;
};

/** A blowjob kink that says nothing more than what a blowjob is. */
const BARE_ORAL = /^(?:your|making your|ordering your|putting your) (?:[\w-]+ )?(?:mouth|throat|lips) (?:on|onto|around|working|full of|taking|sucking) (?:my|me)(?: [\w-]+){0,2}$/i;

/** Names used in more lines than they may be. */
function wornOut(lines: readonly string[]): string[] {
  const plain = lines.map((line) => ` ${wordsOf(line).join(" ")} `);
  return NAMES_FOR_BODIES.filter((name) => plain.filter((line) => line.includes(` ${name} `)).length > allowedLines(name));
}

/** Other telling words of hers that are in this many lines have become a running gag. */
const MAX_OWN_LINES = 2;
function runningGags(lines: readonly string[]): string[] {
  const perLine = lines.map((line) => ideas([line]));
  return [...ideas(lines)].flatMap(([key, word]) => (perLine.filter((said) => said.has(key)).length > MAX_OWN_LINES ? [word] : []));
}

function ownProblems(profile: WrittenProfile): string[] {
  const lines = shownLines(profile);
  const text = lines.join("\n");
  const dirtyKinks = profile.kinks.filter((kink) => count(DIRTY, kink) > 0).length;
  const worn = [...wornOut(lines), ...runningGags(lines)];
  const main = [profile.bio, ...profile.abilities.map((a) => a.use), ...profile.kinks];
  const checks: readonly (readonly [boolean, string])[] = [
    ...SLIPS.map(([pattern, advice]) => [lines.some((line) => pattern.test(line)), advice] as const),
    [count(DIRTY, text) < MIN_DIRTY, "Far too clean. Put real dirty talk into several lines, from her words and phrases."],
    [count(DIRTY, profile.bio) === 0, "The bio is clean. It needs one filthy line."],
    [profile.abilities.some((a) => count(DIRTY, a.use) === 0), "At least one ability has nothing to do with sex. Every ability is used while they have sex and says so in dirty words."],
    [worn.length > 0, `She keeps saying the same words: ${worn.join(", ")}. Leave each in one line and put something different in the others, not a variation of it.`],
    [lines.filter((line) => ORAL.test(line)).length < MIN_ORAL, "Hardly anything about blowjobs. They matter to her as much as fucking: put his mouth on her cock in one ability, one kink and one more line."],
    [!profile.abilities.some((a) => ORAL.test(a.use)), "No ability is about a blowjob. Turn the one that was dealt a blowjob into one."],
    [main.filter((line) => FUCKING.test(line)).length > MAX_FUCKING, "Nearly everything is her fucking his ass. Keep that in two or three lines and make the others about the other sex she was dealt."],
    [profile.kinks.some((kink) => BARE_ORAL.test(kink)), "The blowjob kink only says what a blowjob is. Make it about the detail in her \"Blowjob kink\"."],
    [copied(lines).length > 0, `Copied from her phrases. Write a new line of her own instead of: ${copied(lines).join(" / ")}`],
    [profile.abilities.filter((a) => /^(?:while|when)\b/i.test(a.use)).length > 1, "Several abilities open with while or when. Open each one differently."],
    [profile.abilities.filter((a) => MORE_AND_MORE.test(a.use)).length > 1, "Several abilities say that more of one thing brings more of another. Keep that in one at most and tell the others in a different way."],
    [profile.abilities.filter((a) => GRABBING.test(a.use)).length > 1, "Several abilities only grab or hold him. Replace them with powers that change the sex itself."],
    [dirtyKinks < MIN_DIRTY_KINKS, "The kinks are too polite. At least half of them need a dirty word."],
    [[...profile.likes, ...profile.dislikes].filter((line) => LAZY_TASTE.test(line)).length > MAX_LAZY, "Too many likes and dislikes are built as somebody who does something. Name the thing itself."],
    [profile.kinks.some((kink) => DONE_TO_HER.test(kink)), "A kink reads as something done to her. She does it to him: say it that way round, with \"you\" for him."],
    [lines.filter((line) => ABOUT_HIM.test(line)).length > MAX_ABOUT_HIM, "She talks about him instead of to him. Turn his and him into your and you."],
    [count(SWEAR, text) < MIN_SWEARS, "She hardly swears. Let her swear the way people do with friends, inside the sentences."],
  ];
  return checks.flatMap(([failed, advice]) => (failed ? [advice] : []));
}

/**
 * What is wrong with each profile, as notes for the fixing AI; an empty list when nothing is.
 * Repeats count against the later profile, so the first one to say something keeps it.
 */
export function findProblems(profiles: readonly WrittenProfile[], used: readonly string[] = []): string[][] {
  const lines = profiles.map(shownLines);
  const said = [sayings(used), ...lines.map(sayings)];
  const themes = lines.map(ideas);
  return profiles.map((profile, i) => {
    const again = [...repeats(said[i + 1], said.slice(0, i + 1), 0), ...repeats(themes[i], themes.slice(0, i), MAX_SHARED)].slice(0, MAX_REPEATS);
    const note = again.length > 0 ? [`Other profiles already use these, so say something else instead: ${again.join(", ")}.`] : [];
    return [...ownProblems(profile), ...note];
  });
}
