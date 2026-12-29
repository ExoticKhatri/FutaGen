import type { BackgroundId } from "@/lib/options/background";
import { modeById, type ModeId } from "@/lib/options/mode";

/** Fully opaque and flat — a transparent or cut-out look is the failure this prevents. */
const WHITE_BACKGROUND =
  "The background is a flat, solid, fully opaque pure white (#FFFFFF) filling the whole frame. Never transparent or cut-out, " +
  "with no texture, gradient, floor, shadow, glow or props.";

/**
 * Quiet on purpose: a detailed scene competes with her. Which room it is stays open, because anything named
 * here (a window, a wall colour, a sofa) turns up in every image.
 */
const APARTMENT_BACKGROUND =
  "The background is a room in a modern house. It can be any room, with its own layout, colours, furniture and light. It is kept simple, composed like a professional portrait photo taken with a fast lens: she is in sharp focus and everything behind her is softly out of focus. " +
  "The room is tidy and uncluttered, and nothing in it pulls the eye away from her. " +
  "All the fine detail in the image belongs to her; the background has only large, soft shapes, even when the art style is known for detailed scenery. It is drawn in the same art style. " +
  "She is close to the viewer, large in the frame, brighter and crisper than the room, and clearly separated from it. No other people, text, logos or borders.";

const SHEET_VIEWS =
  "The image is a character sheet: exactly four full-body figures of the same character, side by side in one row, evenly spaced, all at the same scale, never touching or overlapping. " +
  "From left to right: 1. front view, facing the viewer; 2. back view, facing directly away from the viewer; " +
  "3. left view, a full side profile facing the left edge of the image; 4. right view, a full side profile facing the right edge of the image. " +
  "In every view she stands straight and still, arms relaxed at her sides, looking straight ahead in the direction she faces, with a neutral face and no expression. " +
  "Every view is seen straight on at eye level, whatever the body section says about the camera. " +
  "Her face, hair, horns, body, skin, outfit and special features are identical in all four. " +
  "No text, labels, numbers, arrows, lines, panels or borders anywhere.";

/**
 * The arrangement is left open, so no two profiles look alike. What is fixed is what a script needs to cut the
 * photos apart: plain rectangles, each closed in by straight lines in a colour that hardly ever fills a photo's edge.
 */
const PROFILE_LAYOUT =
  "The image is a photo collage: 5 to 7 separate rectangular photos of the same character on a flat, solid pure magenta (#FF00FF) sheet. " +
  "The arrangement is free and made for her alone: the photos have clearly different sizes and aspect ratios, a mix of tall, upright, square and slightly wide ones, never an even grid of equal boxes. No photo is a strip: none is wider than one and a half times its height, and none spans the sheet. " +
  "One of them, the main photo, is tall and the largest. No photo is tiny, and together they fill the sheet, with no large empty magenta area. " +
  "Every photo is a plain rectangle with square corners, exactly upright, never tilted, rounded or overlapping, and is enclosed on all sides by magenta: " +
  "straight, sharp-edged lines of equal width, about 1.5 percent of the image width, between all photos and around the outer edge. " +
  "Every photo fills its rectangle completely with its own picture. Nothing crosses or touches a line: no hair, horn, hand, shadow or glow. " +
  "The lines are never faded or textured, and no large magenta area appears inside a photo. " +
  "No text, numbers, captions, icons, phone screens, app interface, stickers or watermarks anywhere.";

const PROFILE_PHOTOS =
  "Together the photos look like one woman's dating app profile: natural, flattering pictures that a friend or she herself took, each on a different day, in a different place, light, pose, expression and outfit. " +
  "The main photo shows her whole body, upright, in a relaxed, confident pose, from the tips of her horns to her bare feet, in a place that suits what she wears. " +
  "One other photo is a close selfie of her face and shoulders, looking into the camera. " +
  "The rest are a varied choice of dating app moments that suit her, such as a night out, the gym, dancing, a walk, a lazy morning at home, a cafe, a trip or something she loves doing, some from the waist up and some from the knees up. " +
  "The shape of each photo suits what it shows. " +
  "She is alone, large and clearly the focus in every photo, with a simple, softly blurred background: one or two large shapes that say where she is, and no small detail. Every photo has its own place, light and main colour, as in the feed of an influencer, so no two look as if they were taken together. " +
  "Her face, hair, horns, body, skin and special features are identical in all of them. Each photo has its own natural camera angle, whatever the body section says about the camera.";

const PROFILE_CLOTHING =
  "She wears a different outfit in every photo, chosen to fit that photo's place and occasion. " +
  "In the main photo, the full body one, her clothing covers 20 to 30 percent of her body and her feet are bare. It is any light outfit that suits the place, such as shorts with a cropped top, a short summer dress, a dance costume, sportswear or draped festival clothes; swimwear only at the water. It is opaque and stays in place, so nothing explicit is visible. " +
  "The outfits in the other photos are stylish modern clothes that people wear in dating app pictures. In those her feet are out of frame or bare, never in shoes.";

/** What a mode changes in the prompts. Everything not in here is the same in every mode. */
interface ModePrompt {
  /** How the semi prompt's first sentence ends. */
  request: (framingLabel: string) => string;
  /** What she is doing. */
  action: (pose: string) => string;
  background: string;
  /** Replaces the picked outfit and the shared clothing rule. */
  clothing?: string;
  /** The framing as the closing requirements state it. */
  framing: (framingLabel: string) => string;
  /** Replaces the framing's own crop rule. */
  cropRule?: string;
  /** Restated after the enhanced prompt, because it is what makes the mode. */
  requirement?: { name: string; rule: string };
  enhancer: {
    /** The first rule: who and what is in the picture. */
    subject: string;
    /** Follows the background rule. */
    background: string;
    /** What to describe vividly. */
    describe: string;
    /** Follows "do not invent". */
    mayInvent?: string;
  };
}

const STATE_BACKGROUND = "State this plainly in the final prompt.";

const MODE_PROMPTS: Record<ModeId, ModePrompt> = {
  simple: {
    request: (framingLabel) => `make a ${framingLabel} image of it`,
    action: (pose) => `She should be ${pose}.`,
    framing: (framingLabel) => `a ${framingLabel} image.`,
    background: WHITE_BACKGROUND,
    enhancer: {
      subject: "Single demon lady, centered in the frame, nothing else in the scene.",
      background: STATE_BACKGROUND,
      describe: "Describe the character's physical traits, pose, and mood vividly and specifically, staying faithful to every trait listed in the input.",
    },
  },
  sheet: {
    request: () => "make a character sheet of it: one image that shows her four times",
    action: () => `CHARACTER SHEET: ${SHEET_VIEWS}`,
    background: WHITE_BACKGROUND,
    framing: () => "every one of the four views is full body, from horns to bare feet.",
    cropRule: "Nothing should be cropped in any of the four views.",
    requirement: { name: "Character sheet", rule: SHEET_VIEWS },
    enhancer: {
      subject:
        `One demon lady, shown four times as a character sheet, and nothing else in the image. ${SHEET_VIEWS} ` +
        "Say this layout in the final prompt before describing her, with the four views in this order. Then describe her once, in a way that holds for all four, and add what only the back and side views show (the back of her hair and horns, the back of her outfit).",
      background: STATE_BACKGROUND,
      describe:
        "Describe the character's physical traits vividly and specifically, staying faithful to every trait listed in the input. Give her no pose, gesture, action, mood or expression beyond standing straight with a neutral face.",
    },
  },
  profile: {
    request: () => "make a dating profile photo collage of it: one image that holds 5 to 7 separate photos of her",
    action: () => `COLLAGE LAYOUT: ${PROFILE_LAYOUT}\n\nPHOTOS: ${PROFILE_PHOTOS}`,
    background: "Each photo has its own simple, believable place behind her, softly out of focus and never busier than she is. The only thing between the photos is the flat magenta.",
    clothing: PROFILE_CLOTHING,
    framing: () => "5 to 7 photos of different shapes; the main one is full body, from horns to bare feet.",
    cropRule: "The main photo crops nothing. In the others her head, hair and horns are not cropped.",
    requirement: { name: "Collage", rule: `${PROFILE_LAYOUT} ${PROFILE_PHOTOS}` },
    enhancer: {
      subject:
        `One demon lady, shown in 5 to 7 separate photos in one collage. ${PROFILE_LAYOUT} ${PROFILE_PHOTOS} ` +
        "When the input has a PHOTO PLAN, it is final: keep its number of photos, and everything it says about each of them, exactly. " +
        "Without one, design the collage yourself, freshly for this character: five, six and seven photos are equally welcome; decide how many photos there are, and the aspect ratio, size and position of each, so that they fit together and fill the landscape sheet. " +
        "Let her personality lead the arrangement, and do not fall back on a standard one: vary where the main photo stands (left, right or in the middle) and how the others are stacked around it. " +
        "In the final prompt, state the collage rules first, then the layout, photo by photo, with each one's position, share of the sheet and aspect ratio. Then describe her once in a way that holds for all photos, then give each photo two or three sentences.",
      background: "Name one place per photo in a few words, with its light and main colour, and make them clearly different places. Do not list objects or decoration.",
      describe:
        "Describe the character's physical traits vividly and specifically, staying faithful to every trait listed in the input. Keep every photo natural and believable as something a person would post.",
      mayInvent: "The place, expression and outfit of each photo are what you do invent, and the poses and the layout where no PHOTO PLAN gives them. Let them follow from her traits, so the photos show one personality.",
    },
  },
};

/** What a picked background replaces in the mode's prompt. White is what the modes already say. */
const BACKGROUND_PROMPTS: Record<BackgroundId, { background: string; enhancer: Partial<ModePrompt["enhancer"]> } | null> = {
  white: null,
  apartment: {
    background: APARTMENT_BACKGROUND,
    enhancer: {
      subject: "Single demon lady, centered, large in the frame and the only character, in front of a quiet background.",
      background:
        "The input does not say which room it is, so decide that yourself, freshly for this character: pick any room of a modern house that suits her pose, outfit and mood, and give it its own colours, materials, light and time of day. " +
        "Every room of a house is equally welcome; do not fall back on the most usual one or on a standard neutral interior. " +
        "Name the room and describe it in two or three short sentences, after everything about her, and say that it is softly out of focus. Do not fill it with small objects or decoration. " +
        "If her pose needs something to sit, lie or lean on, give her something that belongs in that room, in focus only where she touches it. " +
        "The room's light must not change her skin colour.",
      mayInvent: "The room behind her is the one thing you do invent.",
    },
  },
};

/** Everything a generation says because of its mode and, where the mode leaves it open, the picked background. */
export function modePrompt(mode: ModeId, backgroundId: BackgroundId): ModePrompt {
  const base = MODE_PROMPTS[mode];
  const picked = modeById(mode).picksBackground ? BACKGROUND_PROMPTS[backgroundId] : null;
  if (!picked) return base;
  return { ...base, background: picked.background, enhancer: { ...base.enhancer, ...picked.enhancer } };
}
