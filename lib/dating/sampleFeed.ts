import { SAMPLE_PROFILES } from "@/data/dating/sampleProfiles";
import type { DatingProfile } from "@/types/dating";

/** A profile has five to seven pictures; the counts take turns so all of them get seen. */
const PHOTO_COUNTS = [5, 6, 7] as const;

/** The shapes the generator makes: tall, square and wide. */
const SHAPES = [
  { width: 800, height: 1200 },
  { width: 1000, height: 1000 },
  { width: 1200, height: 800 },
] as const;

/** Degrees around the colour wheel between two pictures, and between two profiles. */
const PHOTO_HUE_STEP = 24;
const PROFILE_HUE_STEP = 67;

/** A drawn stand-in for a picture: a horned figure in a thin frame, so any cropping shows. */
function placeholderPicture(hue: number, { width, height }: (typeof SHAPES)[number]): string {
  const x = width / 2;
  const y = height / 2;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="hsl(${hue} 55% 42%)"/><stop offset="1" stop-color="hsl(${hue + 60} 60% 16%)"/></linearGradient></defs>` +
    `<rect width="100%" height="100%" fill="url(#g)"/>` +
    `<g fill="hsl(${hue} 45% 10%)"><circle cx="${x}" cy="${y - 90}" r="95"/>` +
    `<path d="M${x - 80} ${y - 140}q-70-60-30-150q10 80 80 95zM${x + 80} ${y - 140}q70-60 30-150q-10 80-80 95z"/>` +
    `<path d="M${x - 190} ${y + 250}q0-215 190-215t190 215z"/></g>` +
    `<rect x="16" y="16" width="${width - 32}" height="${height - 32}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** Stand-in feed until characters are generated as a set: the sample profiles with drawn pictures. */
export function buildSampleFeed(): DatingProfile[] {
  return SAMPLE_PROFILES.map((text, p) => ({
    ...text,
    id: text.name,
    photos: Array.from({ length: PHOTO_COUNTS[p % PHOTO_COUNTS.length] }, (_, i) => ({
      id: `${text.name}-${i}`,
      url: placeholderPicture((p * PROFILE_HUE_STEP + i * PHOTO_HUE_STEP) % 360, SHAPES[i % SHAPES.length]),
    })),
  }));
}
