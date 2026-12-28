import type { FramingId } from "@/lib/options/framing";
import { picked, type Look, type Option } from "./fields";

/** Share of the body the outfit covers. Sheer stockings are left out of it: on their own they would use it up. */
export const COVERAGE_PERCENT = 20;

const ADULT_RULE =
  "He is a clearly adult human man, 22 years old, with a fresh young adult face and full adult height-to-head proportions. " +
  "He is feminine in style and grooming, but unmistakably male, and never looks like a teenager or a child.";

/** Cute comes from softness, grooming and expression, never from a younger face or body: see ADULT_RULE. */
const CUTE_RULE =
  "He is adorable and very pretty: a soft, smooth face with a slim chin and gentle features, bright expressive eyes with long lashes and clear highlights, " +
  "a light blush across his cheeks and nose, glossy lips, and fluffy, well kept hair. No beard, no stubble, no harsh lines or heavy shadows on his face.";

/** Fixed on purpose: this character has no body controls. */
const BODY_RULE =
  "He is 5 feet 6 inches (168 cm) tall with a very lean, slim adult build: narrow waist, slender limbs, long legs. " +
  "Slim but healthy, with no protruding ribs or bones. His skin is smooth, with no muscle lines, no abs and no muscle definition. " +
  "His chest is completely flat and male, with no breasts and no cleavage.";

const COVERAGE_RULE =
  `Not counting the stockings, the outfit covers about ${COVERAGE_PERCENT} percent of his body, not less and not more. The rest is bare skin. ` +
  "Fabric may trail or hang for looks, but must not hide more of him. The briefs and chest piece are lined and opaque where it matters, so nothing explicit is visible.";

const FOOTWEAR_RULE = "He wears no shoes, boots, heels, sandals or slippers of any kind. Only the stockings cover his feet.";

const BACKGROUND_RULE =
  "The background is a flat, solid, fully opaque pure white (#FFFFFF) filling the whole frame, with no texture, gradient, scenery, shadow or props. He is alone in the picture.";

const CROP_RULES: Record<FramingId, string> = {
  full_body: "His whole body is in the frame, from the top of his hair and ears to his toes. Nothing is cropped.",
  knees_up: "He is shown from his head to his knees. His head, hair and ears are not cropped.",
  waist_up: "He is shown from his head to his waist. His head, hair and ears are not cropped.",
  close_up: "A close-up of his face and shoulders. His head, hair and ears are not cropped.",
};

const colour = ({ prompt, swatch }: Option) => `${prompt} (${swatch})`;

/** The finished image prompt. It goes to the image model as it is: the app's AI enhancer only knows the demon lady. */
export function buildFemboyPrompt(look: Look): string {
  const say = (field: Parameters<typeof picked>[1]) => picked(look, field).prompt;
  const style = picked(look, "style");
  const ears = picked(look, "ears");
  const main = colour(picked(look, "mainColour"));
  const accent = colour(picked(look, "accentColour"));
  const colours = main === accent ? `entirely in ${main}` : `mainly in ${main}, with ${accent} as the accent on trims, straps and metal`;

  return `An original, highly detailed character illustration of one adult man with a soft, androgynous femboy style, wearing an experimental couture outfit.

ART STYLE: ${style.label} — ${style.prompt} Draw everything strictly in this style.

CHARACTER: ${ADULT_RULE}

FACE: ${CUTE_RULE} He has ${say("expression")}.

BODY: ${BODY_RULE}

LOOKS: His skin is a natural human ${colour(picked(look, "skin"))}. His hair is ${say("hair")}, coloured ${colour(picked(look, "hairColour"))}. He has ${ears.prompt}.

OUTFIT: ${picked(look, "fusion").build(picked(look, "garment"), say("lingerie"), say("trim"))} It must read as one deliberate, finished design that is clearly both things at once, a piece nobody has seen before, not lingerie with ordinary clothes thrown over it. The outfit is ${colours}.
He always wears all of these with it, designed to match:
- ${say("garter")}, clipped to the stockings
- ${say("stockings")}
- ${say("choker")}
- ${say("earrings")}, ${ears.earringsOn}

COVERAGE: ${COVERAGE_RULE}

FOOTWEAR: ${FOOTWEAR_RULE}

POSE: He is ${say("pose")}. His body language is soft, relaxed and charming, and the mood is sweet and playful.

BACKGROUND: ${BACKGROUND_RULE}

FRAMING: ${CROP_RULES[picked(look, "framing").id]} No text, logos or borders.`;
}
