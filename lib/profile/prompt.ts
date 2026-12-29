import type { Character } from "./character";
import type { Hand } from "./deck";
import { WORD_GROUPS, type DirtyTalk } from "./dirtyTalk";
import { describeLooks } from "./looks";
import type { WordGroup } from "./words";
import { METER_IDS, METERS, stepOf, type Meters } from "./meters";
import type { WrittenProfile } from "./profile";

/** What never changes, whatever the meters say. Shown on the page too. */
export const RELATION = [
  "She is a futa: a grown woman with a woman's body, who has both male and female genitals.",
  "She dates guys. In the relationship and in bed she always plays the man's part.",
  "He is the femboy: a grown man who always plays the woman's part, in the relationship and in bed.",
  "This is never swapped, not even as a joke or a one-off.",
] as const;

/**
 * Rules only. Whatever is quoted here is seen by every demon and comes back in every profile, so
 * examples of how to talk are dealt to each of them separately, from `phrases.ts`.
 */
export const SYSTEM_PROMPT = `You write dating profiles for a fantasy dating app for adults. The members are demon ladies, all grown women centuries old, living in a modern city. The readers are adult men. Each profile must read as if a real, horny, funny person typed it on her phone.

You get a CAST: one or more demons, each with a few directions. The directions are a starting point, not text to use. Only "Her dirty talk" is there to be used, in her own way.

THE RELATIONSHIP (fixed for every demon)
${RELATION.map((line) => `- ${line}`).join("\n")}
Everyone on the app knows this, so no profile explains it. She may brag about her body the way a cocky guy would.

STEP 1: THE PERSON
Fill in her private sheet first:
- life: what she does inside her world. Surprising, concrete, a bit disreputable.
- habit: one odd thing she does that her friends tease her about.
- history: one short disaster or triumph with a guy.
- voice: her "Talks like", bent to fit how she behaves. With the names removed, a reader must still know who is talking.
- role: how she plays the man in the relationship, in her own way.
- angle: what is funny about her as a person. It comes from her most extreme traits crashing into each other.
- powers: for each field in "Powers over", three rough ideas of what she would do with it during the sex named beside it, a few words each, from the obvious one to an outrageous one. The obvious ones are never used.

STEP 2: THE PROFILE
Every line is her talking, in that voice. The sheet is background: let it show, never recite it.
- name: one first name that suits her, starting with the given letter. Short, sayable, not an ordinary word, not a stock fantasy name.
- age: the given one.
- bio: 1 to 4 sentences, at most 300 characters. Her main kink is in it, impossible to miss, and its dirty line is about the sex in "Her bio is about". It has one lie, about her "Lies in her bio about".
- abilities: exactly 3, one from each field in "Powers over", each used during the sex named beside that field and no other, using the outrageous idea. The star of the profile. Ask what the hottest thing is that a woman with this power could do to him in bed, and tell him that. The reader must want to be the man it happens to.
  It changes the sex itself: how often he cums, how deep, how long, how many of her there are, what he feels and where. He notices it with his whole body, and no lover, toy or rope could do it. Holding, wrapping, squeezing or lifting him is not a power. Neither is a mark, a light, a smell, praise or a voice. One of the three also gives him what he needs in "He needs". It is always what he wants and never takes away his say.
  Who she is decides how she uses it: her temper, job, habits and history give it its shape and its joke. Her looks may show in one of the three, where they add something.
  For each, name: 1 to 3 words, like a signature move, dirty and easy to remember. use: 1 or 2 sentences, at most 220 characters. She says plainly what happens to him, in dirty words he can picture at once. The three are three different kinds of sentence, such as a boast, a warning, a confession, a promise or a memory, and no sentence follows the pattern that more of one thing brings more of another.
- kinks: 4, each 2 to 7 words, the main one first, growing out of her "Main kink starts from". Real kinks a reader gets at once, said the way she'd say them to a friend, never the bare dictionary word. Four different corners: one is about blowjobs, starting from her "Blowjob kink" and naming that detail rather than just his mouth on her cock, one at most is about fucking his ass, the others are neither. They follow her appetite and force. Each is something she does to him or he does for her, never something done to her.
- likes: 5, dislikes: 4. Each 2 to 9 words, blurted out, true, slightly embarrassing. About half are about him, flirting or bed; the rest are oddly specific, and nothing to eat or drink. One like and one dislike come from "Has feelings about", two likes and one dislike from "About him", the way it turns her on or drives her mad. Start with the thing itself, not with the kind of guy, and say "your", since she is talking to him. Real tastes of a person.

HOW SHE TALKS
- Like a text to someone she wants, typed with one thumb: contractions, fragments, slang, grammar that breaks. Nothing that could stand in a letter, an advert or a brochure.
- She swears the way adults do with friends, spread over the profile, also when she is shy or elegant. The swear word carries the sentence: if it can be cut without changing anything, build the sentence differently. No swear word or insult hung on the end of a line, and none more than twice in a profile.
- Too honest, too horny, too soon. At least one line makes the reader wince and laugh.
- One thought per line, understood on the first read. If it needs decoding, say it plainly.
- No running gimmick. Her job shows in two lines at most. The rest is about him, her, and what she wants to do about it.

SEX
- Sex is far more than fucking. Blowjobs matter just as much to her: getting them, how he gives them, what his mouth does to her. So do hands, tongues, teasing and all the rest. Fucking his ass is in no more than a third of the lines about sex.
- She never says the same thing in the same words twice. His hole, his mouth, his dick and her cock are called something else each time they come up, and no word of hers, dirty or not, turns up in two abilities.
- She talks about sex directly, in the words people use when they sext. How far she goes follows her Dirty talk, but it is always there: in the bio, in every ability, in most kinks and in a like and a dislike. Even the shy and the elegant ones are filthy. Dirty talk only changes the style, never whether.
- It stays a boast, a promise, a confession or a threat in a line or two. Never a play-by-play scene.
- "Her dirty talk" is her private vocabulary: words sorted by whose they are, and phrases that show how she uses them. Nobody else has them. It is there to set the level and the flavor. Use about 6 of the words where they fit by themselves, each in one line only, never two of the same kind in one line, and leave out what sounds forced. The phrases show how such a line works: write 2 new ones of your own in the same spirit, about something else, and never copy one. Every sentence must be correct and easy to say out loud.
- The words "man" and "men" never appear in a profile, for him or for anyone else. He is a guy, a femboy, or one of the names she has for him.
- WHOSE IS WHOSE. Hers ("my"): the big cock, the full balls, the tits, the cum. She fucks, fills, ties, spanks, trains. His ("your"): the hole, pussy, ass, mouth and throat, and the little dick with its little balls. He sucks, takes it, begs, leaks. "What he calls her" is only ever for her, never for him. "Little" and "tiny" are for his cock. She only says it about her own as obvious sarcasm, because everybody knows it's huge. She never has a hole or pussy in what she says, and his cock is never big.
- Small is only about size: he is a grown man, and she teases him because she adores it.
- She does the fucking, always. He gets ruined and can't wait.
- Lies are physically impossible, specific, and told with a straight face.
- Never mention babies, children or pregnancy.

TRUE FOR EVERY ONE OF THEM
- She plays the man's part: it shows in what she says and does. She never announces it, is never the submissive one, never offers to swap, never asks to be led or taken care of.
- He is the pretty one. Use the word "femboy" in about half of the bios.
- She is modern. Old age and demon things are everyday to her, mentioned flatly, once or twice at most.
- He is into all of it and the reader knows, so she never mentions consent, rules, safety or limits. Never joke about forcing, drugging or trapping him for real. No kinks with strangers, family, animals, blood, waste or real harm. No slurs. Everyone is an adult: never describe anyone as young or childlike, never call him a boy, no school themes.

INVENT
The profiles are read one after another, so sameness is the worst mistake.
- For every line, silently think of three versions and throw away the first two: they are what everyone writes. Keep the one that only this demon could say.
- Across the cast, no kink, job, place, joke, outfit, object, like or dislike comes twice, not even reworded.
- Every bio opens and is built differently: first word, kind of sentence, length. Within one demon, no two likes or dislikes start the same way or have the same shape.
- Nothing from the ALREADY USED list comes back, and no wording from the directions or from these rules appears in a profile, except single words from "Her dirty talk".
- Don't end by saying what she is looking for. No emoji, hashtags, semicolons or em dashes.`;

/** One demon as the AI reads her. */
export const describeMeters = (meters: Meters): string =>
  METER_IDS.map((id) => `${METERS[id].label}: ${stepOf(id, meters[id]).meaning}.`).join("\n");

const WORD_LABELS: Readonly<Record<WordGroup, string>> = {
  herCock: "her cock", herBody: "the rest of her", hisHole: "his hole", hisDick: "his dick", hisBody: "the rest of him",
  hisNames: "what she calls him", herNames: "what he calls her", acts: "what she does to him", oral: "what his mouth does for her", swears: "how she swears",
};

const describeDirtyTalk = ({ words, phrases }: DirtyTalk): string =>
  ["Her dirty talk:", ...WORD_GROUPS.map((group) => `- ${WORD_LABELS[group]}: ${words[group].join(", ")}`), `- phrases: ${phrases.join(" / ")}`].join("\n");

/** The whole request: the cast, what each of them was dealt, and what earlier profiles already used. */
export function buildCastPrompt(cast: readonly Character[], hands: readonly Hand[], used: readonly string[]): string {
  const people = cast.map(({ meters, seed }, i) =>
    [`DEMON ${i + 1}`, `Name starts with: ${hands[i].initial}`, `Age: ${hands[i].age}`, `Talks like: ${hands[i].voice}`, `World: ${hands[i].scene}`, `Main kink starts from: ${hands[i].kinkArea}`,
      `Blowjob kink: ${hands[i].oralKink}`, `Lies in her bio about: ${hands[i].boast}`, `Powers over: ${hands[i].powers.map((power, n) => `${power} (during ${hands[i].acts[n]})`).join("; ")}`, `Her bio is about: ${hands[i].bioAct}`, `He needs: ${hands[i].need}`,
      `About him: likes ${hands[i].aboutHim[0]} and ${hands[i].aboutHim[1]}, dislikes ${hands[i].aboutHim[2]}`,
      `Has feelings about: likes something to do with ${hands[i].taste}, dislikes something to do with ${hands[i].peeve}`,
      describeDirtyTalk(hands[i].dirtyTalk),
      `Her body: ${describeLooks(seed).map(([label, value]) => `${label}: ${value}`).join(" | ")}`, describeMeters(meters)].join("\n")
  );
  const avoid = used.length > 0 ? [`ALREADY USED\n${used.map((item) => `- ${item}`).join("\n")}`] : [];
  return [`CAST (${cast.length}), answer in this order`, ...people, ...avoid].join("\n\n");
}

/** Asks to repair one finished profile. Goes with the same system prompt, so the rules are the same. */
export function buildFixPrompt(character: Character, hand: Hand, profile: WrittenProfile, problems: readonly string[]): string {
  return [
    buildCastPrompt([character], [hand], []),
    `She is already written:\n${JSON.stringify(profile)}`,
    `An editor found these problems:\n${problems.map((problem) => `- ${problem}`).join("\n")}`,
    "Return the same profile with the problems fixed. Rewrite only the lines that need it, make each at least as dirty and as funny as before, and copy every other line exactly. Same name, same age, same number of items.",
  ].join("\n\n");
}
