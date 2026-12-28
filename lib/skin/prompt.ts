import { BANDS, GLOWS, ZONES } from "./options";
import { STEP_MAX, type ResolvedSkin } from "./model";
import type { Colour } from "./colour";

const percent = (step: number): number => Math.round((step / STEP_MAX) * 100);
const colourValue = (c: Colour): string => `${c.name}, ${c.hex}, hsl(${Math.round(c.h)}, ${c.s}%, ${c.l}%)`;

function featureSentence(skin: ResolvedSkin): string {
  const { featureOption: option, usesFeatureColour } = skin;
  const looks = [usesFeatureColour ? `in ${skin.featureColour.name}` : "", GLOWS[skin.glow].prompt].filter(Boolean).join(" and ");
  const place = option.fixedPlace ? "" : ` ${ZONES[skin.zone].prompt}`;
  return `Her skin's one special feature: ${[option.prompt, looks].filter(Boolean).join(", ")}${looks && place ? "," : ""}${place}. It is part of the skin itself, not clothing or armour, and does not count as covering her. Her skin has no other marks or decoration.`;
}

/** The SKIN section of the semi prompt: plain words, then the exact values with the scales they sit on. */
export function buildSkinSection(skin: ResolvedSkin): string {
  const scale = BANDS.map((b) => `${b.from} ${b.label.toLowerCase()}`).join(" · ");
  return [
    "SKIN",
    `She has ${skin.band.prompt}. Its colour is ${skin.colour.name} (${skin.colour.hex}), even all over.`,
    `The surface is ${skin.surface.prompt}.`,
    skin.feature > 0 ? featureSentence(skin) : "Her skin is plain, with no marks or decoration.",
    "",
    "Exact values, each with the scale it sits on (guides for the look, never text to draw):",
    `- Uncanny score: ${skin.score} of 100, ${skin.band.label.toLowerCase()}. Scale: ${scale} · 100 the strangest possible.`,
    `- Skin colour: ${colourValue(skin.colour)}. This is the colour in neutral light.`,
    `- Hardness: ${percent(skin.hardness)}%. Scale: 0% soft living skin · 40% supple and firm · 60% hard like porcelain · 100% solid mineral.`,
    `- Gloss: ${percent(skin.gloss)}%. Scale: 0% fully matte · 50% satin · 100% wet or mirror-like.`,
    ...(skin.usesFeatureColour ? [`- Feature colour: ${colourValue(skin.featureColour)}.`] : []),
    ...(skin.feature > 0 ? [`- Feature glow: ${skin.glow} of ${GLOWS.length - 1}. Scale: 0 no light · 1 faint · 2 bright · 3 blazing.`] : []),
  ].join("\n");
}

/** The skin on one line, for the selection summary and the library. */
export function describeSkin(skin: ResolvedSkin): string {
  const { featureOption: option } = skin;
  const feature = [
    `${skin.glow > 0 ? "glowing " : ""}${option.label.toLowerCase()}`,
    skin.usesFeatureColour ? `in ${skin.featureColour.name}` : "",
    option.fixedPlace ? "" : `(${ZONES[skin.zone].label.toLowerCase()})`,
  ];
  return [
    `${skin.surface.label}, ${skin.colour.name} ${skin.colour.hex}`,
    ...(skin.feature > 0 ? [feature.filter(Boolean).join(" ")] : []),
    `uncanny ${skin.score}`,
  ].join(" · ");
}

/** The enhancer's rule for the SKIN section; one bullet of its system prompt. */
export const SKIN_ENHANCER_RULE =
  "The input has a SKIN section: a plain-words description, then exact values, each with the scale it sits on. " +
  "Describe her skin as that colour, that material and at most that one special feature, vividly and in the given art style, and keep the uncanny score's feel. " +
  "The final prompt must keep the skin colour's name and hex code, the material, and the feature with its colour, place and glow. " +
  "Never add another skin feature, and never turn her skin or its feature into clothing or armour.";
