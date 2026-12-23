/**
 * Art style definitions, kept separate from lib/config.ts so styles can be
 * added, edited, or toggled without touching the rest of the generator config.
 *
 * `enabled: false` hides a style from selection (e.g. StyleSelector) without deleting its entry.
 */
export const ART_STYLES = [
  {
    id: 'glistening_anime',
    label: 'Glistening Anime',
    description: 'Modern premium anime illustration style. Features bold, perfectly clean black digital outlines (crisp line art) with rich cel-shading, smooth gradient transitions, and highly reflective, glistening highlights. The character has detailed glossy skin, specular highlights on hair and eyes, and vibrant, saturated colors. Wet surfaces, metallic details, and dripping liquid elements are rendered with high shine and realistic glass/slime-like transparency.',
    enabled: false,
  },
  {
    id: 'anime_suzume',
    label: 'Suzume Anime',
    description: 'Soft luminous Japanese anime style inspired by Makoto Shinkai. Clean precise linework with gentle weight variation, smooth cel shading with gradient transitions, high-saturation vibrant colors, warm cinematic light bloom, professional anime key visual quality.',
    enabled: true,
  },
  {
    id: 'retro_90s_anime',
    label: 'Retro 90s Anime',
    description: 'Nostalgic 1990s hand-painted cel anime aesthetic. Features warm organic colors, subtle film grain, chromatic aberration, and soft focus. Dark charcoal hand-inked line art with natural weight variations, classic geometric triangle highlights on hair, and vintage analog animation cell textures.',
    enabled: false,
  },
  {
    id: 'classic_manga',
    label: 'Classic Manga',
    description: 'Traditional professional black and white Japanese manga page style. Expressive character ink drawing with sharp black pen strokes and beautiful line-weight variation. Shaded entirely using detailed halftone dot textures (screentones), dense cross-hatching, and deep solid black ink fills. Zero color.',
    enabled: false,
  },
  {
    id: 'comic_ink',
    label: 'Comic Ink',
    description: 'Western comic book style. Bold confident ink outlines with dynamic line weight variation. Flat color fills with solid black shadows. Strong graphic composition, high contrast. Professional superhero / fantasy comic art quality.',
    enabled: false,
  },
  {
    id: 'concept_sketch',
    label: 'Concept Sketch',
    description: 'Minimalist concept art linework. Pure black ink outlines on white. Zero shading, focusing entirely on silhouette and anatomical precision with intricate line weight. Professional character design sheet style.',
    enabled: false,
  },
  {
    id: 'watercolor',
    label: 'Watercolor',
    description: 'Soft watercolor fantasy illustration. Flowing paint washes with visible paper texture, delicate color bleeding at edges. Loose expressive brushwork with clean ink outlines. Japanese fantasy illustration quality.',
    enabled: false,
  },
  {
    id: 'ultra_realistic',
    label: 'Cinematic Photo',
    description: 'Hyper-realistic photography style. Shot on 85mm lens f/1.8. Visible skin texture, natural eye reflections, Chiaroscuro lighting, 8K resolution, cinematic color grading.',
    enabled: false,
  },
  {
    id: 'minimal',
    label: 'Minimal',
    description: 'Minimalist cartoon illustration. Bold clean outlines, flat solid colors, zero texture, zero shading gradients. Every feature reduced to its simplest iconic shape — strong readable silhouette, like a timeless memorable cartoon character. Easy to read at a glance.',
    enabled: false,
  },
];
