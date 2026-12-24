/**
 * Hair concept · the HAIR section the semi prompt would carry: plain words
 * first, then every number with the scale it sits on, like the BODY section.
 */
import { cellAt } from "@/lib/body/model";
import { colorScale } from "./color";
import { resolveHair, shows, type HairValues, type ResolvedHair } from "./model";
import {
  BODY_GRID,
  CURLS,
  CURL_SCALE,
  LENGTHS,
  LENGTH_SCALE,
  ORDER_SCALE,
  SHEENS,
  SHEEN_SCALE,
  VOLUME_SCALE,
  outlineWidth,
  padPercent,
} from "./shape";
import { cap, isText, joinAnd } from "./text";
import { MOTIONS, MOTION_SCALE, TRANSFORM_SCALE } from "./uncanny";

// ── Words ─────────────────────────────────────────────────────────────────
function wornSentence(h: HairValues, r: ResolvedHair): string {
  const curl = shows("curl", h.length) ? ` ${CURLS[h.curl].prompt}` : "";
  const fringe = r.fringe ? `, ${r.fringe.prompt}` : "";
  return `${cap(LENGTHS[h.length].prompt)} hair${curl}, ${r.style.prompt}${fringe}.`;
}

function finishSentence(h: HairValues): string | null {
  if (!shows("body", h.length)) return null;
  return `The hair is ${cellAt(BODY_GRID, h.volume, h.order).prompt}, ${SHEENS[h.sheen].prompt}.`;
}

function colorSentence(r: ResolvedHair): string | null {
  if (!r.color) return null;
  return `Its color is ${r.pattern.prompt(r.color.prompt, r.second.prompt)}.`;
}

function materialSentence(r: ResolvedHair): string | null {
  if (!r.material || !r.transform) return null;
  return [
    `${cap(r.transform.prompt(r.material.noun))}.`,
    r.material.look,
    "This material keeps the hair's exact form (length, curl, volume, style) and its colors.",
  ].join(" ");
}

export function buildHairSentence(h: HairValues, r: ResolvedHair = resolveHair(h)): string {
  if (h.length === 0) return "She is completely bald: a smooth, bare scalp with no hair at all.";
  const details = r.details.length > 0 ? `Details: ${joinAnd(r.details.map((d) => d.prompt))}.` : null;
  const motion = r.motion ? `The hair ${r.motion.prompt}.` : null;
  return [wornSentence(h, r), details, finishSentence(h), colorSentence(r), materialSentence(r), motion]
    .filter(isText)
    .join(" ");
}

/** One-line headline for the UI. */
export function summarizeHair(h: HairValues, r: ResolvedHair = resolveHair(h)): string {
  if (h.length === 0) return "Bald";
  const color = r.color
    ? r.pattern.key === "solid"
      ? r.color.label
      : `${r.color.label} + ${r.second.label} ${r.pattern.label.toLowerCase()}`
    : null;
  return [
    LENGTHS[h.length].label,
    shows("curl", h.length) ? CURLS[h.curl].code : null,
    r.style.label,
    color,
    r.material && r.transform ? `${r.transform.pct}% ${r.material.label.toLowerCase()}` : null,
  ]
    .filter(isText)
    .join(" · ");
}

// ── Numbers, each with its scale ──────────────────────────────────────────
function lengthLine(h: HairValues, r: ResolvedHair): string {
  const stop = LENGTHS[h.length];
  if (stop.pct === 0) return `- Length: bald, 0% (${LENGTH_SCALE}).`;
  const base = `- Length: ${stop.label.toLowerCase()}, the longest ends fall ${stop.pct}% of her height below the crown, measured as worn after curl shrinkage (${LENGTH_SCALE}).`;
  const wound = r.style.wound ? " It is wound up, so this sets how big the bun is." : "";
  const trail = stop.pct > 100 ? ` The last ${stop.pct - 100}% lies on the ground.` : "";
  return `${base}${wound}${trail}`;
}

function shapeLines(h: HairValues, r: ResolvedHair): readonly string[] {
  const curl = CURLS[h.curl];
  const body = shows("body", h.length);
  const glow = r.material?.glows ? ` For the ${r.material.noun}, read it as how brightly it glows.` : "";
  return [
    shows("curl", h.length)
      ? `- Curl: ${curl.code}, step ${h.curl + 1} of ${CURLS.length} on the 1A–4C hair-typing scale (${CURL_SCALE}). Pattern size: ${curl.size}.`
      : null,
    body
      ? `- Volume: ${padPercent(h.volume)} / 100, the hair's outline is about ${outlineWidth(h.volume).toFixed(1)}× the width of her head (${VOLUME_SCALE}).`
      : null,
    body ? `- Order: ${padPercent(h.order)} / 100 (${ORDER_SCALE}).` : null,
    shows("sheen", h.length) ? `- Sheen: ${h.sheen + 1} of ${SHEENS.length} (${SHEEN_SCALE}).${glow}` : null,
  ].filter(isText);
}

function colorLines(r: ResolvedHair): readonly string[] {
  if (!r.color) return [];
  const base = `- Color: ${r.color.prompt}, ${colorScale(r.color)}.`;
  if (r.pattern.key === "solid") return [base];
  return [
    base,
    `- Second color: ${r.second.prompt}, ${colorScale(r.second, r.second.natural !== r.color.natural)}. It covers about ${r.pattern.coverage}% of the hair: ${r.pattern.where}.`,
  ];
}

function uncannyLines(h: HairValues, r: ResolvedHair): readonly string[] {
  const material =
    r.material && r.transform
      ? [`- Material: ${r.material.noun}, ${r.transform.pct}% of the hair (${TRANSFORM_SCALE}).`]
      : [];
  const motion = r.motion ? [`- Motion: ${h.motion} of ${MOTIONS.length - 1} (${MOTION_SCALE}).`] : [];
  return [...material, ...motion];
}

export function buildHairSection(h: HairValues, r: ResolvedHair = resolveHair(h)): string {
  const lines = [lengthLine(h, r), ...shapeLines(h, r), ...colorLines(r), ...uncannyLines(h, r)];
  return [
    "HAIR",
    buildHairSentence(h, r),
    "Exact values, each with the scale it sits on (they are proportion guides, never text to draw):",
    ...lines,
  ].join("\n");
}
