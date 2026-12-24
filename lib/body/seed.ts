/**
 * Body block of the seed: 8 base36 characters, one value per slot.
 *
 *   H H M C S W B G
 *   │ │ │ │ │ │ │ └ glutes         (0–4)
 *   │ │ │ │ │ │ └── bust           (0–5)
 *   │ │ │ │ │ └──── waist : hip    (0–35)
 *   │ │ │ │ └────── shoulder : hip (0–35)
 *   │ │ │ └──────── muscle : fat   (0–35)
 *   │ │ └────────── mass           (0–35)
 *   └─┴──────────── height         (4'0" + 0–60 in)
 *
 * Decoding wraps with modulo like the rest of the seed engine, so ANY
 * 8-character base36 string decodes to a valid body. This module only knows
 * the block; where the block sits inside the seed is lib/seed/config.ts.
 */

import { AXIS_MAX, BUST, GLUTES, HEIGHT_IN, type BodyValues } from "./model";

export interface BodyField {
  key: keyof BodyValues;
  length: number;
  /** How many distinct values the field holds */
  size: number;
  /** Added after decoding (height is stored as inches above 4'0") */
  base: number;
}

export const BODY_FIELDS: readonly BodyField[] = [
  { key: "heightIn", length: 2, size: HEIGHT_IN.max - HEIGHT_IN.min + 1, base: HEIGHT_IN.min },
  { key: "mass", length: 1, size: AXIS_MAX + 1, base: 0 },
  { key: "muscle", length: 1, size: AXIS_MAX + 1, base: 0 },
  { key: "balance", length: 1, size: AXIS_MAX + 1, base: 0 },
  { key: "waist", length: 1, size: AXIS_MAX + 1, base: 0 },
  { key: "bust", length: 1, size: BUST.length, base: 0 },
  { key: "glutes", length: 1, size: GLUTES.length, base: 0 },
];

export const BODY_BLOCK_LENGTH = BODY_FIELDS.reduce((sum, f) => sum + f.length, 0);

/** Where each field starts inside the block. */
const FIELD_OFFSETS = BODY_FIELDS.map((_, i) => BODY_FIELDS.slice(0, i).reduce((sum, f) => sum + f.length, 0));

export function encodeBody(b: BodyValues): string {
  return BODY_FIELDS.map((f) => (b[f.key] - f.base).toString(36).toUpperCase().padStart(f.length, "0")).join("");
}

/** Reads one field; missing or non-base36 characters count as 0 (a short or hand-edited seed still decodes). */
function readField(block: string, field: BodyField, index: number): number {
  const chars = block.substring(FIELD_OFFSETS[index], FIELD_OFFSETS[index] + field.length);
  const raw = parseInt(chars, 36);
  return ((Number.isNaN(raw) ? 0 : raw) % field.size) + field.base;
}

export function decodeBody(block: string): BodyValues {
  const entries = BODY_FIELDS.map((field, i) => [field.key, readField(block, field, i)]);
  return Object.fromEntries(entries) as Record<keyof BodyValues, number>;
}
