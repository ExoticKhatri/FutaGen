import type { ModeId } from "@/lib/options/mode";

/** Fully opaque and flat — a transparent or cut-out look is the failure this prevents. */
const WHITE_BACKGROUND =
  "The background is a flat, solid, fully opaque pure white (#FFFFFF) filling the whole frame. Never transparent or cut-out, " +
  "with no texture, gradient, floor, shadow, glow or props.";

const SCENE_BACKGROUND =
  "The background is a complete, detailed scene invented for her: one specific place that suits her look, her pose and the art style, with its own light, depth and mood. " +
  "It fills the whole frame to every edge and is never plain, empty, transparent or cut-out. She stays the clear focus, easy to read against it, and its light falls on her too. " +
  "No other people or creatures, and no text, logos or borders.";

const SHEET_VIEWS =
  "The image is a character sheet: exactly four full-body figures of the same character, side by side in one row, evenly spaced, all at the same scale, never touching or overlapping. " +
  "From left to right: 1. front view, facing the viewer; 2. back view, facing directly away from the viewer; " +
  "3. left view, a full side profile facing the left edge of the image; 4. right view, a full side profile facing the right edge of the image. " +
  "In every view she stands straight and still, arms relaxed at her sides, looking straight ahead in the direction she faces, with a neutral face and no expression. " +
  "Every view is seen straight on at eye level, whatever the body section says about the camera. " +
  "Her face, hair, horns, body, skin, outfit and special features are identical in all four. " +
  "No text, labels, numbers, arrows, lines, panels or borders anywhere.";

/** What a mode changes in the prompts. Everything not in here is the same in every mode. */
interface ModePrompt {
  /** How the semi prompt's first sentence ends. */
  request: (framingLabel: string) => string;
  /** What she is doing. */
  action: (pose: string) => string;
  background: string;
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

const onePicture = {
  request: (framingLabel: string) => `make a ${framingLabel} image of it`,
  action: (pose: string) => `She should be ${pose}.`,
  framing: (framingLabel: string) => `a ${framingLabel} image.`,
};

const DESCRIBE_POSE = "Describe the character's physical traits, pose, and mood vividly and specifically, staying faithful to every trait listed in the input.";
const STATE_BACKGROUND = "State this plainly in the final prompt.";

export const MODE_PROMPTS: Record<ModeId, ModePrompt> = {
  simple: {
    ...onePicture,
    background: WHITE_BACKGROUND,
    enhancer: {
      subject: "Single demon lady, centered in the frame, nothing else in the scene.",
      background: STATE_BACKGROUND,
      describe: DESCRIBE_POSE,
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
  post: {
    ...onePicture,
    background: SCENE_BACKGROUND,
    enhancer: {
      subject: "Single demon lady, the only character in the picture and its clear focus, placed in a scene.",
      background:
        "The input does not describe the scene, so invent it: name the place, the time of day, the weather or air, where the light comes from, and a few concrete details near her, behind her and in the distance. " +
        "Let the choice follow from her traits, outfit and pose, and give the pose what it needs, such as something to sit or lean on. Do not fall back on fire, lava or a generic hell unless her traits call for it. " +
        "The scene must not hide any part of her that is in frame, and her skin must still read as its given colour in that light.",
      describe: DESCRIBE_POSE,
      mayInvent: "The background scene is the one thing you do invent.",
    },
  },
};
