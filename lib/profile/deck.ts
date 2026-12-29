import type { Character } from "./character";
import { dealDirtyTalk, type DirtyTalk } from "./dirtyTalk";
import { shuffled } from "./random";

/**
 * What the AI can't vary by itself: left alone, every demon gets the same polite voice and the same
 * kind of life. Dealt as evenly as possible over a cast. Directions only; the lines to talk like come from `dirtyTalk.ts`.
 */
interface Voice {
  text: string;
  /** The Polish steps it suits. */
  polish: readonly [min: number, max: number];
}

/** Ways people really text. No characters or formats: a gimmick voice turns every line into the same joke. */
const VOICES: readonly Voice[] = [
  { text: "drunk at 2am, typos, oversharing, instant regret", polish: [0, 3] },
  { text: "lowercase, flat, barely bothered, funny without trying", polish: [0, 4] },
  { text: "loud and hyped about him, caps, no chill at all", polish: [0, 3] },
  { text: "telling a friend gossip about herself", polish: [0, 4] },
  { text: "sweet and soft with something filthy under it", polish: [0, 4] },
  { text: "cocky, short, talks shit", polish: [0, 4] },
  { text: "spoiled and annoyed she has to type", polish: [2, 4] },
  { text: "blunt, says the thing and stops", polish: [0, 4] },
  { text: "rambling, keeps correcting herself, ends up somewhere dirtier", polish: [0, 3] },
  { text: "awkward and horny, can't hide either", polish: [0, 4] },
  { text: "low voice, slow, knows exactly what she's doing", polish: [1, 4] },
  { text: "mean flirting, insults that are compliments", polish: [0, 4] },
  { text: "tired after a long shift, too honest because of it", polish: [0, 4] },
  { text: "bad jokes with total confidence", polish: [0, 3] },
];

const SCENES: readonly string[] = [
  "nightlife", "fighting or contact sport", "street food", "internet fame", "petty crime", "hospital nights", "trucks and highways", "hair and beauty",
  "live music", "demolition or building", "wild animals", "reality TV", "weddings", "gambling", "dance", "the sea", "motorbikes and cars", "horror and Halloween",
  "gyms", "tattoos and piercing", "video games", "debt collecting", "fashion", "security and bodyguarding", "pest control", "professional curses",
];

/** Where her main kink starts from. The kink itself is hers to make up. */
const KINK_AREAS: readonly string[] = [
  "restraint", "something he wears", "obedience and orders", "touch, sensation or temperature", "being looked at, posing", "voice and words", "legs and feet",
  "her size and strength", "marking and claiming", "costumes and roles", "waiting and being denied", "worship", "making him pretty", "materials: latex, leather, silk, fur",
  "punishment and rewards", "chasing and catching", "biting and scratching", "power games and bets",
];

/** What the lie in her bio is about. */
const BOASTS: readonly string[] = [
  "how many rounds she goes", "how he walks the next day", "what he has to tell his boss", "how long he sleeps after", "what he screams",
  "how big she is", "what happened to the last guy", "what she broke in the room", "how fast he gives up acting tough", "his legs", "the state of the sheets",
  "what his friends notice about him", "how many times he finishes before she does", "his voice the day after", "what a doctor said", "how he looks at chairs now",
];

/**
 * What one of her abilities is good for: something he wants or struggles with in bed. Only the need is dealt.
 * The power that answers it is hers to invent; a dealt power or body part turns it into a gimmick.
 */
const NEEDS: readonly string[] = [
  "he cums too fast", "he's too shy to say what he wants", "he's worn out after work", "she is away for a week", "she is far too big for him", "he can't stop thinking", "he wants to cum again right away", "he's never felt sexy", "he wants it rough without the aches",
  "they only have five minutes", "he wants it to last all night", "he has to stay quiet", "he's bored of the usual", "he wants every hole used at once", "he can't cum from his hole yet", "he gags too easily", "he wants to feel owned all day", "he wants to know what it's like for her",
  "he wants to be teased in public without anyone noticing", "he gets cold and wants to be held", "he wants to be wanted", "he can't stay in one position for long", "he wants a fantasy that isn't possible", "he wants to feel full for longer", "he loses the mood halfway", "he wants to be praised",
  "he wants to let go completely", "he wakes up horny in the middle of the night", "he wants to be told off", "his favorite spot is hard to reach", "he wants to remember it in detail", "he wants to be shown off", "he needs to be fucked to sleep", "he wants to be surprised", "he wants her cum and more of it", "he misses her smell",
  "he gets nervous right before", "he always hides his face", "he laughs when he is embarrassed", "he falls asleep too soon", "he can't relax his hole", "he wants to be carried", "he wants to be kissed the whole time", "his legs cramp", "he wants to hear how good he is while his mouth is full", "he wants to be watched only by her",
  "he forgets to breathe", "he wants to cum together with her", "he wants to feel small", "he wants to feel expensive", "he wants to be ruined and still go to work", "he wants to ride but has no rhythm", "he is ticklish", "he gets jealous", "he wants to be fought over", "he wants to feel her heartbeat",
  "he wants to be undressed slowly", "he can't choose what he wants", "he hates the moment when she pulls out", "he wants to be teased by letter", "he wants to be found", "he wants more hands on him", "he wants to be talked through it", "he wants to feel it in his belly", "he wants to know when she thinks of him", "he always cums before he may",
  "he misses her when she is in the next room", "he wants to be tested", "he wants to taste himself on her", "he wants to be spoiled after", "he can't stand the cold bed in the morning", "he wants to be warmed up for hours", "he wants to outlast her for once", "he wants to be louder than he dares", "he wants to be used while he reads", "he wants a night that never happened twice",
  "he is proud and wants to lose it", "he wants to earn it", "he wants to be marked where nobody sees", "he wants to feel her cum move", "he wants to be bent further than he can", "he wants to be her favorite", "he wants to be held down by nothing", "he wants to feel every vein", "he wants to be filled without waiting", "he wants to dream of it",
];

/**
 * What her three abilities have power over. Only the field is dealt; what she does with it in bed is hers to invent.
 * Without it every demon gets the same one: something of hers wraps around him and tightens.
 */
const POWERS: readonly string[] = [
  "time", "gravity", "distance", "doubles of herself", "his sense of touch", "his orgasms", "her own orgasms", "size", "changing shape", "dreams", "wishes", "curses", "contracts", "heat and cold", "appetite", "stamina", "healing", "shared feelings",
  "rooms and doors", "clothes", "shadows", "reflections", "luck", "taste", "liquids", "electricity", "being invisible", "breath", "heartbeats", "repeating a moment", "magnetism", "softness and hardness", "hidden thoughts", "her cum", "being in several places", "how sensitive he is", "promises", "music and rhythm",
];

const BLOWJOB = "a blowjob, him sucking her cock";
/** What her blowjob kink is about. Undealt, everybody's is just his mouth on her cock. */
const ORAL_KINKS: readonly string[] = [
  "where he does it, somewhere they could be caught", "how messy and wet it gets", "having him swallow", "coming on his face", "her balls", "keeping her cock warm in his mouth while she does something else", "lipstick and what it leaves behind", "eye contact",
  "holding his hair", "being woken up by it", "how slow he has to go", "how deep he can take it", "him doing it dressed up", "him talking or humming with his mouth full", "him kissing and worshipping it", "him tasting himself on her", "doing it as a reward", "doing it as an apology", "two times in a row", "only the tip, teasing",
];
const FUCKING = "her fucking his ass";
/** What else two people do in bed. */
const OTHER_ACTS: readonly string[] = [
  "her hands on him", "her mouth on him", "her cock between his thighs", "her tits", "grinding with clothes still on", "her sitting on his face", "a toy in her hand", "making out that gets out of hand",
  "a massage that turns filthy", "edging him", "her tongue between his cheeks", "him touching himself while she watches",
];

/** What about him two of her likes and one of her dislikes are about. Left open, every one of them likes men who blush. */
const ABOUT_HIM: readonly string[] = [
  "his underwear", "how he sits", "his laugh", "how he walks away", "what he texts at night", "the noises he makes", "his perfume", "how he eats", "his fingers", "how he undresses", "his lies", "his playlist", "how he wakes up", "his hips when he dances", "his nails", "his jealousy",
  "how he asks for more", "what he wears at home", "his bad timing", "his neck", "his lipstick", "how he kisses", "his driving", "how he drinks", "his selfies", "his temper", "how he bends down", "his bragging", "his shoes", "how he falls asleep", "his excuses", "how he says her name",
];

/** What one of her likes and one of her dislikes is about. Undealt, everybody likes the same late snack. */
const TASTES: readonly string[] = [
  "a sport", "an insect", "a household chore", "public transport", "a colour", "old technology", "a holiday", "furniture", "a board or card game", "bad television", "a tool", "a body part of his",
  "a smell", "money", "a bird", "his clothes", "a word", "queues", "a hobby of his", "weather", "his manners", "a fabric", "shops", "sleep", "his messages", "neighbours", "birthdays", "photos", "his hair", "songs",
];

/** In years. */
const AGE = { min: 200, max: 3000 } as const;

const INITIALS = [..."ABCDEFGHIJKLMNOPRSTUVWYZ"];

const ABILITIES = 3;
const ABOUT_HIM_EACH = 3;

export interface Hand {
  initial: string;
  age: number;
  voice: string;
  scene: string;
  kinkArea: string;
  boast: string;
  need: string;
  /** One per ability. */
  powers: readonly string[];
  /** The sex each ability is used in, in the order of `powers`. Undealt, all of it is fucking. */
  acts: readonly string[];
  oralKink: string;
  /** The sex her bio talks about. */
  bioAct: string;
  /** Two for her likes, one for her dislikes. */
  aboutHim: readonly string[];
  taste: string;
  peeve: string;
  dirtyTalk: DirtyTalk;
}

/** One of the options dealt least so far, so nothing comes back before everything has been used. */
function deal(options: readonly string[], dealt: readonly string[], random: () => number): string {
  const uses = options.map((option) => dealt.filter((d) => d === option).length);
  const least = Math.min(...uses);
  const from = options.filter((_, i) => uses[i] === least);
  return from[Math.floor(random() * from.length)];
}

/** One hand per demon. */
export function dealHands(cast: readonly Character[], random: () => number = Math.random): Hand[] {
  const dirtyTalk = dealDirtyTalk(cast.length, random);
  const needs = shuffled(NEEDS, random);
  const powers = shuffled(POWERS, random);
  const aboutHim = shuffled(ABOUT_HIM, random);
  const others = shuffled(OTHER_ACTS, random);
  const oralKinks = shuffled(ORAL_KINKS, random);
  return cast.reduce<Hand[]>((hands, { meters: { polish } }) => {
    const fitting = VOICES.filter((voice) => polish >= voice.polish[0] && polish <= voice.polish[1]).map((voice) => voice.text);
    const tastes = hands.flatMap((h) => [h.taste, h.peeve]);
    const taste = deal(TASTES, tastes, random);
    const hand = {
      initial: deal(INITIALS, hands.map((h) => h.initial), random),
      age: AGE.min + Math.floor(random() * (AGE.max - AGE.min + 1)),
      voice: deal(fitting, hands.map((h) => h.voice), random),
      scene: deal(SCENES, hands.map((h) => h.scene), random),
      kinkArea: deal(KINK_AREAS, hands.map((h) => h.kinkArea), random),
      boast: deal(BOASTS, hands.map((h) => h.boast), random),
      need: needs[hands.length],
      powers: powers.slice(hands.length * ABILITIES, (hands.length + 1) * ABILITIES),
      acts: shuffled([BLOWJOB, FUCKING, others[hands.length]], random),
      oralKink: oralKinks[hands.length],
      bioAct: deal([BLOWJOB, FUCKING, "something other than fucking"], hands.map((h) => h.bioAct), random),
      aboutHim: aboutHim.slice(hands.length * ABOUT_HIM_EACH, (hands.length + 1) * ABOUT_HIM_EACH),
      taste,
      peeve: deal(TASTES, [...tastes, taste], random),
      dirtyTalk: dirtyTalk[hands.length],
    };
    return [...hands, hand];
  }, []);
}
