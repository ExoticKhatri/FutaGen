import type { Choice } from "@/types/choice";

/**
 * Art style definitions, kept in their own file so styles can be added, edited, or toggled without
 * touching the rest of the generator.
 *
 * - `description` goes into the prompt; `summary` is the one-line hint shown in the picker.
 * - `enabled: false` hides a style from selection without deleting its entry.
 */
const DEFINITIONS = [
  {
    id: 'glistening_anime',
    label: 'Glistening Anime',
    summary: 'Modern premium anime illustration style',
    description: 'Modern premium anime illustration style. Features bold, perfectly clean black digital outlines (crisp line art) with rich cel-shading, smooth gradient transitions, and highly reflective, glistening highlights. The character has detailed glossy skin, specular highlights on hair and eyes, and vibrant, saturated colors. Wet surfaces, metallic details, and dripping liquid elements are rendered with high shine and realistic glass/slime-like transparency.',
    enabled: true,
  },
  {
    id: 'anime_suzume',
    label: 'Suzume Anime',
    summary: 'Soft Japanese Suzume anime style inspired by Makoto Shinkai',
    description: 'Soft Japanese Suzume anime style inspired by Makoto Shinkai. Clean precise linework with gentle weight variation, high-saturation vibrant colors, warm cinematic light, professional anime key visual quality.',
    enabled: true,
  },
  {
    id: 'retro_90s_anime',
    label: 'Retro 90s Anime',
    summary: 'Nostalgic 1990s hand-painted cel anime aesthetic',
    description: 'Nostalgic 1990s hand-painted cel anime aesthetic. Features warm organic colors, subtle film grain, chromatic aberration, and soft focus. Dark charcoal hand-inked line art with natural weight variations, classic geometric triangle highlights on hair, and vintage analog animation cell textures.',
    enabled: true,
  },
  {
    id: 'classic_manga',
    label: 'Classic Manga',
    summary: 'Traditional professional black and white Japanese manga page style',
    description: 'Traditional professional black and white Japanese manga page style. Expressive character ink drawing with sharp black pen strokes and beautiful line-weight variation. Shaded entirely using detailed halftone dot textures (screentones), dense cross-hatching, and deep solid black ink fills. Zero color.',
    enabled: true,
  },
  {
    id: 'comic_ink',
    label: 'Comic Ink',
    summary: 'Western comic book style',
    description: 'Western comic book style. Bold confident ink outlines with dynamic line weight variation. Flat color fills with solid black shadows. Strong graphic composition, high contrast. Professional superhero / fantasy comic art quality.',
    enabled: true,
  },
  {
    id: 'concept_sketch',
    label: 'Concept Sketch',
    summary: 'Minimalist concept art linework',
    description: 'Minimalist concept art linework. Pure black ink outlines on white. Zero shading, focusing entirely on silhouette and anatomical precision with intricate line weight. Professional character design sheet style.',
    enabled: true,
  },
  {
    id: 'watercolor',
    label: 'Watercolor',
    summary: 'Soft watercolor fantasy illustration',
    description: 'Soft watercolor fantasy illustration. Flowing paint washes with visible paper texture, delicate color bleeding at edges. Loose expressive brushwork with clean ink outlines. Japanese fantasy illustration quality.',
    enabled: true,
  },
  {
    id: 'ultra_realistic',
    label: 'Cinematic Photo',
    summary: 'Hyper-realistic photography style',
    description: 'Hyper-realistic photography style. Shot on 85mm lens f/1.8. Visible skin texture, natural eye reflections, Chiaroscuro lighting, 8K resolution, cinematic color grading.',
    enabled: true,
  },
  {
    id: 'minimal',
    label: 'Minimal',
    summary: 'Minimalist cartoon illustration',
    description: 'Minimalist cartoon illustration. Bold clean outlines, flat solid colors, zero texture, zero shading gradients. Every feature reduced to its simplest iconic shape — strong readable silhouette, like a timeless memorable cartoon character. Easy to read at a glance.',
    enabled: true,
  },
] as const;

export type ArtStyleId = (typeof DEFINITIONS)[number]["id"];

interface ArtStyle {
  id: ArtStyleId;
  label: string;
  summary: string;
  description: string;
  enabled: boolean;
}

export const ART_STYLES: readonly ArtStyle[] = DEFINITIONS;

/** What can be picked and generated. */
export const ENABLED_ART_STYLES: readonly ArtStyle[] = ART_STYLES.filter((s) => s.enabled);

if (ENABLED_ART_STYLES.length === 0) throw new Error("lib/options/artStyles.ts: at least one art style must be enabled.");

/** Suzume anime if it is enabled, otherwise the first enabled style. */
export const DEFAULT_ART_STYLE_ID: ArtStyleId = (ENABLED_ART_STYLES.find((s) => s.id === "anime_suzume") ?? ENABLED_ART_STYLES[0]).id;

/** Narrows a string that came from outside (storage, a request) to an enabled style. */
export function isArtStyleId(value: unknown): value is ArtStyleId {
  return ENABLED_ART_STYLES.some((s) => s.id === value);
}

export function artStyleById(id: ArtStyleId): ArtStyle {
  return ART_STYLES.find((s) => s.id === id) ?? ENABLED_ART_STYLES[0];
}

/** A style as the library records it. */
export function artStyleRef(id: ArtStyleId): Choice<ArtStyleId> {
  return { id, label: artStyleById(id).label };
}
