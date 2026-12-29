import { POSE_TITLES } from "@/data/demonlady/pose";
import { OUTFIT_TITLES } from "@/data/demonlady/outfit";
import type { Meters } from "./meters";
import { EXPRESSIONS, LIGHTS, NIGHT_LIGHTS, pickByMood, PLACES, POSE_MOODS, SHOTS, type Place, type PlaceKind, type Pose } from "./moods";
import { shuffled, type Random } from "./random";

/**
 * The collage, decided in code: how many photos, how big, where, and in each the pose, expression, place and light.
 * Left to the AI, every collage has six photos, one very wide strip and a bikini, all in the same kind of place.
 */
type Outfit = (typeof OUTFIT_TITLES)[number];

/** One photo on the sheet; position and size are shares of the sheet, from 0 to 1. */
export interface PlannedPhoto {
  column: number;
  x: number;
  y: number;
  width: number;
  height: number;
  main: boolean;
  pose: Pose;
  expression: string;
  /** Null in the one photo that shows her at what she does: that place is in her story. */
  place: Place | null;
  light: string;
  shot: string;
  /** Only the main photo's; the others are dressed for their place. */
  outfit: Outfit | null;
}

type Box = Pick<PlannedPhoto, "column" | "x" | "y" | "width" | "height" | "main">;

export const PHOTO_COUNTS = [5, 6, 7] as const;
/** Width against height of the whole sheet, the 3:2 that Profile mode asks for. */
const SHEET_RATIO = 3 / 2;
/** No strips, in either direction. */
export const RATIO_LIMITS = { min: 0.5, max: 1.4 } as const;
/** The main photo shows her whole body, so it has to be tall. */
const MAIN_MAX_RATIO = 0.8;
const MIN_AREA = 0.07;
/** How much larger the main photo is than the next one. */
const MAIN_LEAD = 1.2;
/** The most different shapes in one collage are at least this far apart, or it looks like a grid. */
const MIN_CONTRAST = 1.5;
/** Cuts of neighbouring columns this close would line up into a row. */
const MIN_STAGGER = 0.05;

const NOT_IN_PHOTOS: ReadonlySet<Pose> = new Set<Pose>([
  // Limp or eerie: nothing anyone would post.
  "Rising Limp As If Pulled By Strings", "Marionette With Limbs Hanging", "Spider Crawl With Head Tilted", "Floating Curled Up Asleep", "Head Tilted Sideways At An Eerie Angle",
  // Too suggestive for a photo everybody sees.
  "Crawling Forward Like A Panther", "Side Profile With Arched Back",
]);

/** For the selfie: poses that live in the face and hands. */
const FACE_POSES: readonly Pose[] = [
  "Peace Sign", "Waving", "Thinking Pose", "Saluting", "Running Fingers Through Her Hair", "Finger On Lips", "Blowing A Kiss", "Heart Hands", "Framing Her Face With Both Hands", "Chin Resting On Hand",
  "Pointing At The Viewer", "Playful Claw Hands", "Laughing With Head Thrown Back", "Reaching Toward The Viewer",
];

/** For the main photo: the whole of her, upright. */
const UPRIGHT_POSES: readonly Pose[] = [
  "Standing Tall", "Arms Crossed", "Hand On Hip", "Leaning", "Walking", "Looking Back", "Arms Raised", "Hands Behind Back", "Stretching", "Power Pose", "Twirling", "Looking Over Shoulder", "Leaning Against Wall", "Arms Outstretched", "Tiptoe Stance", "Casual Lean",
  "Standing With Legs Crossed", "Contrapposto With One Hip Raised", "Both Hands On Hips", "Hands Behind Head", "Runway Strut", "Curtsy", "Ballet Arabesque", "Ballet Pirouette", "Flamenco Dance With Raised Arms", "Yoga Tree Pose", "Martial Arts Crane Stance", "Levitating With Arms Spread",
];

/** She is longer than she is high, so an upright photo would cut her off. */
const LYING_POSES: ReadonlySet<Pose> = new Set<Pose>([
  "Lying Down", "Reclining", "Lying On Stomach With Chin In Hands", "Lying On Side With Head Propped Up", "Full Front Split", "Backbend Bridge", "Flying Kick", "Diving Downward",
]);

const LYING_MIN_RATIO = 1.15;

export const ratioOf = ({ width, height }: Pick<PlannedPhoto, "width" | "height">): number => (width / height) * SHEET_RATIO;
const areaOf = ({ width, height }: Box): number => width * height;

/** Splits 1 into random parts, none more than about three times another. */
function split(parts: number, random: Random): number[] {
  const weights = Array.from({ length: parts }, () => 0.5 + random());
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return weights.map((weight) => weight / total);
}

/** Where each part starts. */
const startsOf = (sizes: readonly number[]): number[] => sizes.map((_, i) => sizes.slice(0, i).reduce((sum, size) => sum + size, 0));

/**
 * Whether any heights could give all photos of a column a shape within the limits. Most attempts fail here, so
 * asking this before the heights are worked out makes dealing many times faster, with the same results.
 */
function canHold(width: number, photos: number): boolean {
  const evenRatio = ratioOf({ width, height: 1 / photos });
  return evenRatio >= RATIO_LIMITS.min && evenRatio <= RATIO_LIMITS.max;
}

/** Any arrangement in columns, good or not; null when a column is too narrow or too wide for its photos. The largest photo is the main one. */
function rollBoxes(count: number, random: Random): Box[] | null {
  // The only number that works: four columns are too narrow for fewer than seven photos, three too few for seven.
  const columns = count < 7 ? 3 : 4;
  // One photo per column, and the rest dropped in anywhere.
  const perColumn = Array.from({ length: count - columns }, () => Math.floor(random() * columns)).reduce(
    (counts, column) => counts.map((n, i) => (i === column ? n + 1 : n)),
    Array.from({ length: columns }, () => 1)
  );
  const widths = split(columns, random);
  if (!widths.every((width, i) => canHold(width, perColumn[i]))) return null;
  const lefts = startsOf(widths);
  const boxes = perColumn.flatMap((photos, column) => {
    const heights = split(photos, random);
    const tops = startsOf(heights);
    return heights.map((height, i) => ({ column, x: lefts[column], y: tops[i], width: widths[column], height, main: false }));
  });
  const largest = Math.max(...boxes.map(areaOf));
  return boxes.map((box) => ({ ...box, main: areaOf(box) === largest }));
}

/** Cuts of neighbouring columns at the same height would read as a grid. */
const isStaggered = (boxes: readonly Box[]): boolean =>
  boxes.every((a) => a.y === 0 || boxes.every((b) => b.y === 0 || b.column !== a.column + 1 || Math.abs(a.y - b.y) >= MIN_STAGGER));

function isGood(boxes: readonly Box[]): boolean {
  const ratios = boxes.map(ratioOf);
  const [main] = boxes.filter((box) => box.main);
  return (
    ratios.every((ratio) => ratio >= RATIO_LIMITS.min && ratio <= RATIO_LIMITS.max) &&
    Math.max(...ratios) / Math.min(...ratios) >= MIN_CONTRAST &&
    ratioOf(main) <= MAIN_MAX_RATIO &&
    boxes.every((box) => areaOf(box) >= MIN_AREA && (box.main || areaOf(main) >= areaOf(box) * MAIN_LEAD)) &&
    isStaggered(boxes)
  );
}

/** Far more than are ever needed; it only keeps a broken random source from hanging the page. */
const MAX_TRIES = 20_000;

function dealBoxes(random: Random): Box[] {
  const count = PHOTO_COUNTS[Math.floor(random() * PHOTO_COUNTS.length)];
  for (let i = 0; i < MAX_TRIES; i++) {
    const boxes = rollBoxes(count, random);
    if (boxes && isGood(boxes)) return boxes;
  }
  throw new Error("No collage layout found");
}

/** Underwear rather than something to be photographed in. */
const NOT_FOR_MAIN: ReadonlySet<Outfit> = new Set<Outfit>(["Lace Bralette And Ruffled Mini Skirt"]);
const SWIMWEAR: ReadonlySet<Outfit> = new Set<Outfit>(["Bikini", "Halter Bikini", "Ruffled Bikini", "Bikini With Sheer Sarong", "Cutout One Piece Swimsuit", "High Leg Bodysuit"]);
const SPORTSWEAR: ReadonlySet<Outfit> = new Set<Outfit>(["Sports Bra And Gym Shorts"]);

/** Where so little clothing is normal, and she can stand in full. */
const LIGHT_CLOTHES_PLACES: readonly PlaceKind[] = ["nature", "city", "night", "home", "travel", "event"];
const LYING_PLACES: readonly PlaceKind[] = ["water", "nature", "home", "sport"];

function mainPlaces(outfit: Outfit): readonly PlaceKind[] {
  if (SWIMWEAR.has(outfit)) return ["water"];
  return SPORTSWEAR.has(outfit) ? ["sport"] : LIGHT_CLOTHES_PLACES;
}

const LAUGHING_POSE: Pose = "Laughing With Head Thrown Back";
const LAUGHING = "laughing out loud";

interface PlanOptions {
  /** Without a story nobody knows what she does, so no photo shows her at it. */
  hasStory?: boolean;
  random?: Random;
}

/** A new collage: 5, 6 or 7 photos, equally often, that suit her personality without being the same for her every time. */
export function dealPhotoPlan(meters: Meters, { hasStory = true, random = Math.random }: PlanOptions = {}): PlannedPhoto[] {
  const boxes = dealBoxes(random);
  const others = shuffled(boxes.filter((box) => !box.main), random);
  // The squarest one is the selfie; one of the rest shows her at what she does.
  const selfie = others.reduce((best, box) => (Math.abs(ratioOf(box) - 1) < Math.abs(ratioOf(best) - 1) ? box : best));
  const atWork = hasStory ? others.find((box) => box !== selfie) : undefined;
  const outfit = shuffled(OUTFIT_TITLES.filter((title) => !NOT_FOR_MAIN.has(title)), random)[0];
  const lights = shuffled(LIGHTS, random);
  const nightLight = shuffled(NIGHT_LIGHTS, random)[0];
  const shots = shuffled(SHOTS, random);

  const posesFor = (box: Box): readonly Pose[] => {
    if (box.main) return UPRIGHT_POSES;
    if (box === selfie) return FACE_POSES;
    return POSE_TITLES.filter((pose) => !NOT_IN_PHOTOS.has(pose) && !FACE_POSES.includes(pose) && (ratioOf(box) >= LYING_MIN_RATIO || !LYING_POSES.has(pose)));
  };

  // The main photo chooses first: its outfit leaves it the fewest places.
  const order = [...boxes].sort((a, b) => Number(b.main) - Number(a.main));
  const dealt = order.reduce<PlannedPhoto[]>((plan, box, i) => {
    const poses = posesFor(box).filter((pose) => plan.every((photo) => photo.pose !== pose));
    const pose = pickByMood(poses, (title) => POSE_MOODS[title], meters, random);
    const faces = EXPRESSIONS.filter(({ text }) => plan.every((photo) => photo.expression !== text));
    const kinds = box.main ? mainPlaces(outfit) : LYING_POSES.has(pose) ? LYING_PLACES : null;
    const open = PLACES.filter(({ kind }) => plan.every((photo) => photo.place?.kind !== kind));
    const suitable = kinds ? open.filter(({ kind }) => kinds.includes(kind)) : open;
    const place = box === atWork ? null : pickByMood(suitable.length > 0 ? suitable : open, ({ moods }) => moods, meters, random);
    const photo: PlannedPhoto = {
      ...box,
      pose,
      expression: pose === LAUGHING_POSE ? LAUGHING : pickByMood(faces, ({ moods }) => moods, meters, random).text,
      place,
      light: place?.kind === "night" ? nightLight : lights[i],
      shot: box === selfie ? "she took it herself at arm's length" : shots[i],
      outfit: box.main ? outfit : null,
    };
    return [...plan, photo];
  }, []);
  return dealt.sort((a, b) => a.column - b.column || a.y - b.y);
}

const percent = (share: number): string => `${Math.round(share * 100)}%`;

function shapeOf(ratio: number): string {
  if (ratio < 0.85) return "upright";
  return ratio <= 1.15 ? "nearly square" : "slightly wide";
}

/** The plan as the enhancer and the image model read it. */
export function describePhotoPlan(plan: readonly PlannedPhoto[]): string {
  const columns = Math.max(...plan.map((photo) => photo.column)) + 1;
  const isSelfie = (photo: PlannedPhoto): boolean => !photo.main && FACE_POSES.includes(photo.pose);
  const lines = plan.map((photo, i) => {
    const ratio = ratioOf(photo);
    const kind = photo.main ? "the main photo, full body, " : isSelfie(photo) ? "the close selfie, " : "";
    return (
      `${i + 1}. Column ${photo.column + 1}: ${kind}${shapeOf(ratio)}, width to height ${ratio.toFixed(2)}:1. ` +
      `From ${percent(photo.x)} to ${percent(photo.x + photo.width)} of the sheet's width and from ${percent(photo.y)} to ${percent(photo.y + photo.height)} of its height. ` +
      `Pose: ${photo.pose}. Expression: ${photo.expression}. Place: ${photo.place?.text ?? "where she does what she does, from her story"}. Light: ${photo.light}. Shot: ${photo.shot}.` +
      (photo.outfit ? ` Outfit: ${photo.outfit}.` : "")
    );
  });
  return [
    `Exactly ${plan.length} photos in ${columns} columns, counted from the left, each column filled from top to bottom. The columns are cut at different heights, so no line runs across the whole sheet and no photo is a wide strip.`,
    ...lines,
  ].join("\n");
}
