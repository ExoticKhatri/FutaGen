/**
 * Everything the skin can be made of. `from` is the lowest uncanny score (0–100) an option needs:
 * nothing on her skin may be stranger than its score. Lists are read by index from the seed.
 */

export interface SkinOption {
  label: string;
  /** One line for the menus. */
  hint: string;
  /** How the prompt says it. */
  prompt: string;
  from: number;
}

export const BANDS = [
  { label: "Human", from: 0, prompt: "fully human, natural skin" },
  { label: "Touched", from: 15, prompt: "almost human skin with something slightly off about it" },
  { label: "Otherworldly", from: 35, prompt: "clearly not human skin, strange but beautiful" },
  { label: "Inhuman", from: 60, prompt: "deeply inhuman skin that no living person could have" },
  { label: "Eldritch", from: 85, prompt: "utterly alien, dreamlike skin that defies nature" },
] as const;

/** Lowest score for each column of the surface pad, from soft to mineral. */
export const HARDNESS_FROM = [0, 15, 35, 55] as const;

/** Surface pad: gloss from top to bottom, hardness from left to right. */
export const SURFACES = [
  [
    { label: "Dewy", prompt: "soft and dewy, with a wet sheen" },
    { label: "Lacquered", prompt: "supple and lacquered, like polished latex" },
    { label: "Glass", prompt: "hard and glassy, with sharp reflections and light catching inside its edges" },
    { label: "Metal", prompt: "solid polished metal, mirroring its surroundings" },
  ],
  [
    { label: "Natural", prompt: "soft and natural, with fine pores and a healthy satin finish" },
    { label: "Silken", prompt: "supple and silken, unnaturally even" },
    { label: "Porcelain", prompt: "hard, smooth porcelain with a gentle glaze" },
    { label: "Marble", prompt: "cool polished marble" },
  ],
  [
    { label: "Velvet", prompt: "soft and velvety, completely matte" },
    { label: "Clay", prompt: "firm and matte, like unglazed clay" },
    { label: "Bone", prompt: "hard, dry and matte, like bone" },
    { label: "Stone", prompt: "rough, matte carved stone" },
  ],
] as const;

export interface FeatureOption extends SkinOption {
  /** Takes the skin's own tone until it glows, instead of the feature colour. */
  natural?: boolean;
  /** Always sits in the same place, so there is nothing to choose. */
  fixedPlace?: boolean;
}

/** The one special thing about her skin. Seeds store the position, so add new ones at the end. */
export const FEATURES = [
  { label: "None", hint: "Plain skin", prompt: "", from: 0 },
  { label: "Freckles", hint: "Fine dots", prompt: "scattered freckles", from: 0, natural: true },
  { label: "Scars", hint: "Healed, slightly raised lines", prompt: "a few healed, slightly raised scars", from: 0, natural: true },
  { label: "Pale patches", hint: "Vitiligo, with crisp edges", prompt: "crisp-edged pale vitiligo patches", from: 0, natural: true },
  { label: "Tattoo", hint: "Flowing ornamental lines", prompt: "flowing ornamental tattoo linework", from: 0 },
  { label: "Veins", hint: "A branching network under the skin", prompt: "a branching network of visible veins", from: 15 },
  { label: "Markings", hint: "Small angular symbols", prompt: "small angular rune-like markings", from: 20 },
  { label: "Dipped limbs", hint: "Hands and feet fade into another colour", prompt: "forearms, hands, lower legs and feet that fade smoothly into another colour, as if dipped", from: 25, fixedPlace: true },
  { label: "Stripes", hint: "Tapering, like a tiger", prompt: "tapering tiger stripes", from: 30 },
  { label: "Metal seams", hint: "Repaired with metal, like kintsugi", prompt: "thin kintsugi-like seams of inlaid metal", from: 30 },
  { label: "Scales", hint: "Patches that fade into the skin", prompt: "patches of small overlapping scales that fade into the skin", from: 30 },
  { label: "Fur", hint: "Short, dense and soft", prompt: "patches of short, dense, soft fur", from: 35 },
  { label: "Feathers", hint: "Small and layered", prompt: "patches of small layered feathers growing from the skin", from: 40 },
  { label: "Cracks", hint: "Deep, open fissures", prompt: "deep open cracks in the skin", from: 45 },
  { label: "Crystals", hint: "Clusters breaking the surface", prompt: "clusters of small crystals breaking through the skin", from: 55 },
  { label: "Night sky", hint: "Windows into space, with stars", prompt: "areas where the skin becomes a window into a starry night sky", from: 70 },
] as const satisfies readonly FeatureOption[];

export const ZONES = [
  { label: "All over", prompt: "all over her body" },
  { label: "Face", prompt: "on her face, framing her features without hiding them" },
  { label: "Neck and collarbones", prompt: "on her neck and collarbones" },
  { label: "Shoulders and back", prompt: "across her shoulders and upper back" },
  { label: "Arms and hands", prompt: "along her arms and hands" },
  { label: "Waist", prompt: "around her waist" },
  { label: "Hips and thighs", prompt: "down her hips and outer thighs" },
  { label: "Lower legs and feet", prompt: "on her lower legs and feet" },
] as const;

export const GLOWS = [
  { label: "None", prompt: "", from: 0 },
  { label: "Faint", prompt: "faintly glowing", from: 35 },
  { label: "Bright", prompt: "brightly glowing", from: 50 },
  { label: "Blazing", prompt: "blazing with light", from: 70 },
] as const;
