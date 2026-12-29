import { withRequirements, type PromptRequirements } from "@/lib/prompt/rules";
import type { Character } from "./character";
import { isDirtyLine } from "./dirtyLine";
import { describeLooks } from "./looks";
import { METER_IDS, stepOf, type MeterId } from "./meters";
import { describePhotoPlan, type PlannedPhoto } from "./photoPlan";
import type { WrittenProfile } from "./profile";

/** Meters about sex and what she is looking for: nothing a photo should show. */
const PRIVATE_METERS: ReadonlySet<MeterId> = new Set(["openness", "intent", "appetite", "dirtyTalk"]);

/** What else has no place in a photo of her alone. */
const PRIVATE = /\b(?:kink\w*|sex\w*|naked|nude|strip\w*|orgasm\w*|futa|femboys?|leash\w*|collar(?:s|ed|ing)?|kneel\w*|knees|beg|begs|begging|bed|bedroom|lap|submi\w*|obey\w*|fetish\w*)\b/i;

const isClean = (line: string): boolean => !isDirtyLine(line) && !PRIVATE.test(line);

/** Her sheet and likes are written for a filthy profile; the photos get only the sentences about her daily life. */
const cleanText = (text: string): string => text.split(/(?<=[.!?;])\s+/).filter(isClean).join(" ");

const PHOTO_DIRECTIONS =
  "The photo plan gives every photo its pose, expression, place, light and way of being taken. Keep all of them. " +
  "If a pose and a place are hard to join, keep both and find a reason for them. Crop so that the pose can be read. Her expression is drawn clearly, and her face looks different in every photo. " +
  "The main photo's outfit is the planned one, cut and coloured to suit her character and drawn as normal clothing for that place. For each of the others choose clothes that fit the place and her taste, each time another kind of garment and another main colour. " +
  "The collage reads like the feed of an influencer: every photo clearly another place, another day, another light and another main colour, so that no two look as if they were taken together. " +
  "The backgrounds stay in the background: each is told in one short sentence, with its light, one or two large recognisable shapes and nothing else, softly blurred. " +
  "They are ordinary photos that anyone could see: she is dressed, alone, and nothing in them is sexual or suggestive.";

const STORY_DIRECTIONS =
  "Bring in her story through what she is busy with, what she holds and what she wears: one photo shows her at what she does, one shows her habit, one shows something she likes. " +
  "The story is for you only: none of its words appear as text in the image.";

/** A like about him would put him, or his absence, in the photo. */
const isAboutHim = (line: string): boolean => /\byou(?:r|rs)?\b/i.test(line);

/** The parts of a profile that a photo can show. */
type Story = Pick<WrittenProfile, "sheet" | "likes">;

/** Who she is, as far as a photo can show it. */
export function describeStory({ meters, seed }: Character, profile: Story | null): string {
  const looks = new Map(describeLooks(seed));
  const rows: readonly (readonly [string, string | null | undefined])[] = [
    ["What she does", profile && cleanText(profile.sheet.life)],
    ["Her habit", profile && cleanText(profile.sheet.habit)],
    ["What is funny about her", profile && cleanText(profile.sheet.angle)],
    ["Character", METER_IDS.filter((id) => !PRIVATE_METERS.has(id)).map((id) => stepOf(id, meters[id]).meaning).join("; ")],
    ["Likes", profile?.likes.filter((like) => isClean(like) && !isAboutHim(like)).join("; ")],
    ["Her taste in clothes", looks.get("Usual clothes")],
  ];
  return rows.flatMap(([label, value]) => (value ? [`- ${label}: ${value}`] : [])).join("\n");
}

/** Profile mode's own semi prompt with the photo plan and who she is added. Without a written profile only her character is known. */
export function withPhotoPlan(semiPrompt: string, character: Character, profile: Story | null, plan: readonly PlannedPhoto[]): string {
  const directions = profile ? `${PHOTO_DIRECTIONS} ${STORY_DIRECTIONS}` : PHOTO_DIRECTIONS;
  return `${semiPrompt}\n\nPHOTO PLAN:\n${describePhotoPlan(plan)}\n\nHER STORY:\n${describeStory(character, profile)}\n\n${directions}`;
}

/** The final prompt. The enhancer can drop a rule while rewriting, so the key ones and the plan are restated in code. */
export const finishPicturePrompt = (enhanced: string, requirements: PromptRequirements, plan: readonly PlannedPhoto[]): string =>
  `${withRequirements(enhanced, requirements)}\n- Photo plan, to be followed exactly: ${describePhotoPlan(plan)}`;
