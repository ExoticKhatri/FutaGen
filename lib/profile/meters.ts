/**
 * Who she is, in numbers. Every meter has five steps, and each step is a sentence about how she behaves:
 * the AI is given the sentence, because to it 62 and 70 are the same number.
 */
export const STEP_MAX = 4;

interface Step {
  label: string;
  /** What the AI is told. Behaviour only, never a ready-made phrase it could copy into a bio. */
  meaning: string;
}

interface Meter {
  label: string;
  steps: readonly [Step, Step, Step, Step, Step];
}

export const METERS = {
  force: {
    label: "Force",
    steps: [
      { label: "Gentle", meaning: "leads by patience; always asks first and lets him come to her" },
      { label: "Nudging", meaning: "leads by suggesting; you only notice later that she decided everything" },
      { label: "In charge", meaning: "decides openly and expects him to go along" },
      { label: "Bossy", meaning: "gives orders and enjoys being obeyed" },
      { label: "Overpowering", meaning: "relentless and intense; once he has said yes she takes over completely" },
    ],
  },
  social: {
    label: "Social",
    steps: [
      { label: "Hermit", meaning: "avoids people; writing this profile was an ordeal" },
      { label: "Introvert", meaning: "quiet, few friends, opens up slowly" },
      { label: "Ambivert", meaning: "fine in company, fine alone, depends on the day" },
      { label: "Outgoing", meaning: "talks to strangers, always has plans" },
      { label: "Life of the party", meaning: "loud, knows everyone, cannot sit still or keep a secret" },
    ],
  },
  warmth: {
    label: "Warmth",
    steps: [
      { label: "Ice cold", meaning: "distant and hard to read; affection has to be earned" },
      { label: "Cool", meaning: "reserved; shows she cares by what she does, never by saying it" },
      { label: "Friendly", meaning: "easy-going and kind without fuss" },
      { label: "Affectionate", meaning: "openly loving, touches a lot" },
      { label: "Smothering", meaning: "gives far too much attention and cannot help it" },
    ],
  },
  openness: {
    label: "Openness",
    steps: [
      { label: "Mortified", meaning: "deeply embarrassed by her kink; it slips out anyway and she tries to cover it up" },
      { label: "Hinting", meaning: "mentions her kink sideways and hopes he gets it" },
      { label: "Matter-of-fact", meaning: "says her kink like any other fact about herself" },
      { label: "Proud", meaning: "brings her kink up early and grins about it" },
      { label: "Shameless", meaning: "her kink is the first thing she says" },
    ],
  },
  intent: {
    label: "Intent",
    steps: [
      { label: "Just fun", meaning: "wants a good night and says so" },
      { label: "Casual", meaning: "wants someone regular without a label" },
      { label: "Open", meaning: "will see where it goes" },
      { label: "Serious", meaning: "wants a real relationship" },
      { label: "Marriage", meaning: "is already planning the rest of their lives" },
    ],
  },
  appetite: {
    label: "Appetite",
    steps: [
      { label: "Tame", meaning: "her kink is soft and almost innocent, and she takes it very seriously" },
      { label: "Mild", meaning: "her kink is a small, particular thing most people would shrug at" },
      { label: "Kinky", meaning: "her kink is a real one that needs a willing partner" },
      { label: "Filthy", meaning: "her kink is intense and she thinks about it a lot" },
      { label: "Wild", meaning: "her kink is strange or extreme enough that she has had to explain it to people" },
    ],
  },
  dirtyTalk: {
    label: "Dirty talk",
    steps: [
      { label: "Cheeky", meaning: "says filthy things as jokes, grinning, and waits for him to catch on" },
      { label: "Suggestive", meaning: "says filthy things slowly and quietly, one at a time, like a secret" },
      { label: "Dirty", meaning: "talks about sex the way others talk about food" },
      { label: "Filthy", meaning: "says out loud what other people only think in bed" },
      { label: "No filter", meaning: "every topic ends in sex within one sentence, and she isn't sorry" },
    ],
  },
  jealousy: {
    label: "Jealousy",
    steps: [
      { label: "Carefree", meaning: "never jealous; finds it flattering when others look at him" },
      { label: "Relaxed", meaning: "trusts easily and rarely asks" },
      { label: "Watchful", meaning: "notices who he talks to and says nothing" },
      { label: "Territorial", meaning: "makes sure people know he is taken" },
      { label: "Possessive", meaning: "he is hers, and she wants that to be visible" },
    ],
  },
  humour: {
    label: "Humour",
    steps: [
      { label: "Dead serious", meaning: "never jokes, and is funny only by accident" },
      { label: "Dry", meaning: "deadpan; you are never sure she was joking" },
      { label: "Wry", meaning: "amused by most things, herself included" },
      { label: "Playful", meaning: "teases everyone she likes" },
      { label: "Clown", meaning: "cannot say one thing straight, commits to stupid bits" },
    ],
  },
  polish: {
    label: "Polish",
    steps: [
      { label: "Feral", meaning: "no manners, no filter, eats with her hands" },
      { label: "Rough", meaning: "blunt, practical, swears mildly, dresses for comfort" },
      { label: "Ordinary", meaning: "cleans up fine when she has to" },
      { label: "Put together", meaning: "has taste and notices when others don't" },
      { label: "Elegant", meaning: "immaculate, formal, expensive habits" },
    ],
  },
  ego: {
    label: "Ego",
    steps: [
      { label: "Self-roasting", meaning: "makes herself the joke before anyone else can" },
      { label: "Modest", meaning: "surprised when someone is into her" },
      { label: "Confident", meaning: "knows what she is worth and leaves it there" },
      { label: "Cocky", meaning: "assumes he is already interested" },
      { label: "Goddess", meaning: "sincerely believes nobody alive is hotter than she is" },
    ],
  },
  chaos: {
    label: "Chaos",
    steps: [
      { label: "Spreadsheet", meaning: "controls every detail and gets twitchy when something is improvised" },
      { label: "Steady", meaning: "reliable and calm, likes knowing what comes next" },
      { label: "Flexible", meaning: "plans until something better comes up" },
      { label: "Impulsive", meaning: "acts first and thinks about it the next day" },
      { label: "Menace", meaning: "trouble follows her because she starts it" },
    ],
  },
  demon: {
    label: "Demon",
    steps: [
      { label: "Passes for human", meaning: "hides being a demon, badly" },
      { label: "Settled in", meaning: "has lived among humans so long it hardly comes up" },
      { label: "Half and half", meaning: "human flat, demon habits" },
      { label: "Old ways", meaning: "still does things the way they were done centuries ago" },
      { label: "Ancient evil", meaning: "talks about curses, thrones and past wars like last weekend" },
    ],
  },
} as const satisfies Record<string, Meter>;

export type MeterId = keyof typeof METERS;
export type Meters = Readonly<Record<MeterId, number>>;

export const METER_IDS = Object.keys(METERS) as MeterId[];
export const stepOf = (meter: MeterId, step: number): Step => METERS[meter].steps[step];
