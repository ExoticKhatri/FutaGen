import type { POSE_TITLES } from "@/data/demonlady/pose";
import { METER_IDS, type MeterId, type Meters } from "./meters";

/** What her personality looks like from outside. Poses, expressions and places are picked by it. */
type Mood = "shy" | "bold" | "playful" | "serious" | "warm" | "cold" | "elegant" | "wild" | "calm" | "uncanny";

/** Which moods each end of a meter brings. Meters about sex and love are left out: they say nothing about a photo. */
const METER_MOODS: Partial<Record<MeterId, { low: readonly Mood[]; high: readonly Mood[] }>> = {
  force: { low: ["calm"], high: ["bold"] },
  social: { low: ["shy"], high: ["playful"] },
  warmth: { low: ["cold"], high: ["warm"] },
  humour: { low: ["serious"], high: ["playful"] },
  polish: { low: ["wild"], high: ["elegant"] },
  ego: { low: ["shy"], high: ["bold"] },
  chaos: { low: ["calm", "serious"], high: ["wild"] },
  demon: { low: [], high: ["uncanny"] },
};

const MIDDLE = 2;

/** How strongly she is in a mood, from 0 up. */
function strengthOf(mood: Mood, meters: Meters): number {
  return METER_IDS.reduce((sum, id) => {
    const ends = METER_MOODS[id];
    const off = meters[id] - MIDDLE;
    const moods = off < 0 ? ends?.low : ends?.high;
    return moods?.includes(mood) ? sum + Math.abs(off) : sum;
  }, 0);
}

/** So that nothing is impossible: now and then even a shy demon does a high kick. */
const BASE_WEIGHT = 0.25;

/** One of the items by chance, the ones that suit her much more often. */
export function pickByMood<T>(items: readonly T[], moodsOf: (item: T) => readonly Mood[], meters: Meters, random: () => number): T {
  const weights = items.map((item) => BASE_WEIGHT + Math.max(0, ...moodsOf(item).map((mood) => strengthOf(mood, meters))));
  const target = random() * weights.reduce((sum, weight) => sum + weight, 0);
  const index = weights.findIndex((_, i) => weights.slice(0, i + 1).reduce((sum, weight) => sum + weight, 0) > target);
  return items[index === -1 ? items.length - 1 : index];
}

export type Pose = (typeof POSE_TITLES)[number];

/** Every pose of the library; a new one has to be given its moods here. */
export const POSE_MOODS: Readonly<Record<Pose, readonly Mood[]>> = {
  "Standing Tall": ["serious", "cold", "elegant"], "Arms Crossed": ["cold", "bold", "serious"], "Hand On Hip": ["bold", "playful"], Sitting: ["calm", "shy"], Leaning: ["calm", "cold"], Walking: ["calm", "bold"], "Looking Back": ["playful", "shy"],
  Kneeling: ["calm"], Jumping: ["wild", "playful"], Crouching: ["wild"], "Arms Raised": ["wild", "playful"], "Hands Behind Back": ["shy", "elegant"], "Lying Down": ["calm"], Running: ["wild"], "Fighting Stance": ["bold", "wild"], "Peace Sign": ["playful", "warm"],
  Waving: ["warm", "shy"], "Thinking Pose": ["serious", "calm"], Stretching: ["calm"], "Power Pose": ["bold"], Squatting: ["wild", "bold"], Twirling: ["playful", "warm"], Reclining: ["elegant", "calm"], Saluting: ["playful", "serious"], "Hands On Knees": ["playful"],
  "Looking Over Shoulder": ["cold", "elegant"], "Sitting Cross Legged": ["calm", "shy"], "Leaning Against Wall": ["cold", "bold"], "Arms Outstretched": ["warm", "wild"], "Hugging Self": ["shy"], "Tiptoe Stance": ["shy", "playful"], "Casual Lean": ["calm", "bold"],
  "One Knee Down": ["serious", "bold"], Floating: ["uncanny", "calm"], "Standing With Legs Crossed": ["shy", "elegant"], "Contrapposto With One Hip Raised": ["bold", "elegant"], "Both Hands On Hips": ["bold"], "Hands Behind Head": ["bold", "calm"],
  "Running Fingers Through Her Hair": ["elegant", "bold"], "Runway Strut": ["bold", "elegant"], "Back Turned With Head Tilted Back": ["cold", "elegant"], "Side Profile With Arched Back": ["elegant"], "Leaning Forward Toward The Viewer": ["playful", "warm"],
  Curtsy: ["elegant", "shy"], "Deep Theatrical Bow": ["playful", "elegant"], "Beckoning With One Finger": ["bold"], "Finger On Lips": ["cold", "playful"], "Blowing A Kiss": ["warm", "playful"], "Heart Hands": ["warm", "playful"], "Framing Her Face With Both Hands": ["shy", "warm"],
  "Chin Resting On Hand": ["calm", "serious", "cold"], "Pointing At The Viewer": ["bold", "playful"], "Reaching Toward The Viewer": ["warm"], "Playful Claw Hands": ["playful", "wild", "uncanny"], "Laughing With Head Thrown Back": ["playful", "wild"], "Praying Hands": ["shy", "serious"],
  "Sitting With Knees Hugged To Chest": ["shy"], "Sitting Sideways With Legs Folded": ["elegant", "shy"], "Sitting With One Knee Up": ["bold", "calm"], "Sitting Back On Her Hands": ["calm", "warm"], "Lotus Meditation": ["calm", "uncanny"],
  "Lying On Stomach With Chin In Hands": ["warm", "playful"], "Lying On Side With Head Propped Up": ["calm", "elegant"], "Crawling Forward Like A Panther": ["wild"], "Low Three Point Landing": ["bold", "wild"], "Ballet Arabesque": ["elegant"], "Ballet Pirouette": ["elegant"],
  "Belly Dance Hip Sway": ["playful", "warm"], "Flamenco Dance With Raised Arms": ["elegant", "bold"], "Breakdance Freeze": ["wild"], "Full Front Split": ["bold", "elegant"], "Backbend Bridge": ["wild"], Handstand: ["wild", "playful"], "Yoga Tree Pose": ["calm"], "Yoga Dancer Pose": ["calm", "elegant"],
  "High Kick": ["wild", "bold"], "Flying Kick": ["wild"], "Throwing A Punch": ["bold", "wild"], "Martial Arts Crane Stance": ["serious", "playful"], "Mid Air Backflip": ["wild"], "Sprint Start": ["serious", "bold"], "Diving Downward": ["wild"],
  "Casting A Spell With Both Hands": ["uncanny"], "Levitating With Arms Spread": ["uncanny"], "Floating Upside Down": ["uncanny", "wild"], "Floating Curled Up Asleep": ["uncanny"], "Rising Limp As If Pulled By Strings": ["uncanny"], "Marionette With Limbs Hanging": ["uncanny"],
  "Spider Crawl With Head Tilted": ["uncanny"], "Head Tilted Sideways At An Eerie Angle": ["uncanny"], "Summoning With Arms Raised To The Sky": ["uncanny", "bold"], "Seated In Mid Air Like On A Throne": ["uncanny", "elegant", "cold"],
};

export interface Mooded {
  text: string;
  moods: readonly Mood[];
}

const mooded = (moods: readonly Mood[], texts: string): Mooded[] => texts.split("|").map((text) => ({ text: text.trim(), moods }));

export const EXPRESSIONS: readonly Mooded[] = [
  ...mooded(["shy"], "a small closed-mouth smile, eyes slipping to the side | caught off guard, eyebrows up | trying not to smile and failing | chin tucked, looking up carefully | a nervous half laugh"),
  ...mooded(["bold"], "a slow, sure smirk | one eyebrow raised, unimpressed | chin up, looking down her nose, amused | a wide, victorious grin | a steady stare that dares the viewer to say something"),
  ...mooded(["playful"], "tongue out, one eye shut | cheeks puffed out | laughing so hard her eyes are closed | a wink with a crooked grin | an over-the-top shocked face | crossed eyes on purpose"),
  ...mooded(["serious"], "completely deadpan | brows drawn together in concentration | a polite passport-photo face | thoughtful, looking past the camera | sceptical, lips pressed together"),
  ...mooded(["warm"], "a big open smile that reaches her eyes | soft eyes and a tender smile | beaming, nose wrinkled | a happy sigh, eyes half closed | proud and touched at once"),
  ...mooded(["cold"], "a blank, cool stare | bored, eyelids low | a thin smile that gives nothing away | looking away as if the camera were not there | mildly annoyed at being photographed"),
  ...mooded(["elegant"], "composed, with the hint of a smile | serene, eyes lowered | a gracious, practised smile | calm profile, gaze in the distance"),
  ...mooded(["wild"], "a feral, toothy grin | shouting with joy | mischief all over her face, biting back a laugh | wild-eyed and thrilled | out of breath and grinning"),
  ...mooded(["calm"], "relaxed and content, eyes closed to the sun | quiet, at ease, faintly smiling | sleepy and unbothered | listening, softly focused"),
  ...mooded(["uncanny"], "a smile held a little too long | staring without blinking, politely | delighted by something nobody else can see | ancient patience, faintly entertained"),
];

/** Places of the same kind look alike, so a collage uses each kind once. */
export type PlaceKind = "water" | "nature" | "city" | "night" | "home" | "sport" | "culture" | "travel" | "food" | "ride" | "event";
export interface Place extends Mooded {
  kind: PlaceKind;
}

const places = (kind: PlaceKind, moods: readonly Mood[], texts: string): Place[] => mooded(moods, texts).map((place) => ({ ...place, kind }));

export const PLACES: readonly Place[] = [
  ...places("water", ["calm", "warm"], "a wide beach at low tide | a hotel pool | a lake jetty | a rocky cove | a boat deck | a waterfall pool"),
  ...places("nature", ["calm", "shy"], "a flower field | a pine forest path | a mountain lookout | desert dunes | a snowy meadow under a clear sky | an autumn park | a lavender field"),
  ...places("city", ["cold", "bold"], "a rooftop | a plain concrete wall | a zebra crossing | an old staircase street | a balcony above the city | a colourful painted wall | a quiet bridge"),
  ...places("night", ["playful", "wild"], "a neon side street | a dance floor | a karaoke room | a night market | a bar counter | a city viewpoint at night"),
  ...places("home", ["shy", "warm"], "a sunny kitchen | a sofa corner | a window seat | a plain bedroom wall | a small balcony with plants | a hallway mirror"),
  ...places("sport", ["bold", "wild"], "a gym | a running track | a climbing hall | a tennis court | a skate park | a dance studio"),
  ...places("culture", ["elegant", "serious"], "a white gallery room | an old library | a theatre staircase | a museum hall | a record shop | a glasshouse of palms"),
  ...places("travel", ["warm", "playful"], "a sunny old town square | a whitewashed island lane | a temple courtyard | a canal side | a cliff road | a train platform"),
  ...places("food", ["warm", "calm"], "a pavement cafe | a ramen counter | a diner booth | a bakery front | an ice cream stand | a farmers market"),
  ...places("ride", ["wild", "cold"], "a convertible | a tram window seat | a parked motorbike by the road | an aeroplane window seat | a ferry rail"),
  ...places("event", ["playful", "elegant"], "a music festival field | a fairground | a garden party | a wedding dance floor | a street carnival | an ice rink"),
];

/** The light gives every photo its own colour, which is what makes a feed look like different days. */
export const LIGHTS: readonly string[] = [
  "golden evening sun", "hard midday sun", "soft grey daylight", "pink dusk", "blue hour", "early morning haze", "direct phone flash", "bright white daylight", "backlight with a glowing rim", "clear winter light", "dappled shade", "deep orange sunset", "cool light after rain",
];

export const NIGHT_LIGHTS: readonly string[] = ["blue and green neon", "direct phone flash in the dark", "warm string lights", "red club light", "a single street lamp", "cool blue moonlight"];

/** How the photo came about, as in anybody's feed. */
export const SHOTS: readonly string[] = [
  "a friend took it", "a candid she did not notice", "phone propped up, on a timer", "taken from below", "taken from slightly above", "caught mid-movement", "a posed feed picture", "a snapshot from the side", "seen from across a table", "a wide lens from close by",
];
