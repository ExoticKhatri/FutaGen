import {
  BUST,
  GLUTES,
  HEIGHT_IN,
  PONDERAL,
  REFERENCE_HEIGHT_IN,
  SHOULDER_HIP,
  WAIST_HIP,
  bmiAtReferenceHeight,
  deriveMetrics,
  feetInches,
  type BodyMetrics,
  type BodyValues,
} from "./model";
import type { LabelledRow } from "@/types/row";

const cm = (inches: number) => Math.round(inches * 2.54);
const heightWithCm = (inches: number) => `${feetInches(inches)} (${cm(inches)} cm)`;

/** The body in plain words. States "adult" outright so short heights and small busts never read as childlike. */
function buildBodySentence(b: BodyValues, m: BodyMetrics = deriveMetrics(b)): string {
  return [
    `She is ${m.heightBand.prompt}.`,
    `Her build is ${m.build.prompt}.`,
    `She has ${m.silhouette.prompt}.`,
    `She has ${BUST[b.bust].prompt} and ${GLUTES[b.glutes].prompt}.`,
  ].join(" ");
}

/** One numeric measurement: its value, and the whole scale it sits on so a reader can place it. */
function measurement(name: string, value: string, scale: string): string {
  return `- ${name}: ${value}. Scale: ${scale}`;
}

/**
 * The full BODY section of the semi-generated prompt: the plain-words
 * description AND every numeric value together with its scale, so the
 * enhancement AI can read both the meaning and where the number falls.
 *
 * This section reaches the image model too (as part of the semi prompt, or
 * carried into the enhanced prompt), so it says outright that the numbers are
 * proportion guides.
 *
 * Real body weight is left out on purpose. Weight depends on height (a 9 ft
 * athlete weighs ~900 lb, which reads as obese), so heaviness is given as the
 * height-neutral BMI-at-5'6" instead.
 */
export function buildBodySection(b: BodyValues, m: BodyMetrics = deriveMetrics(b)): string {
  const bmi = (p: number) => bmiAtReferenceHeight(p).toFixed(1);
  const ref = feetInches(REFERENCE_HEIGHT_IN);

  return [
    "BODY",
    buildBodySentence(b, m),
    "",
    "Exact values, each with the scale it sits on (use both the words above and these numbers to get her proportions right; they are proportion guides, never text to draw):",
    measurement(
      "Height",
      `${heightWithCm(b.heightIn)}, ${m.heightBand.label.toLowerCase()}`,
      `${heightWithCm(HEIGHT_IN.min)} very petite · ${heightWithCm(REFERENCE_HEIGHT_IN)} average · ${heightWithCm(72)} tall · ${heightWithCm(84)} very tall · ${heightWithCm(HEIGHT_IN.max)} towering.`
    ),
    measurement(
      `Heaviness (BMI as it would read at ${ref}, so it does not depend on her height)`,
      `${m.bmiAtReference.toFixed(1)}, ${m.build.label.toLowerCase()}`,
      `${bmi(PONDERAL.min)} very slender · 20 slim · 23 healthy average · 28 thick and curvy · ${bmi(PONDERAL.max)} plus-size. A taller or shorter body keeps the same proportions, only scaled.`
    ),
    measurement(
      "Muscle : fat",
      `${m.musclePct}% muscle : ${100 - m.musclePct}% fat`,
      "0% soft, no visible muscle · 25% soft with light tone · 50% balanced and fit · 75% athletic, clearly defined · 100% heavily muscled with minimal body fat. This is what her mass is made of, not how much of it there is.",
    ),
    measurement(
      "Shoulder-to-hip width ratio",
      `${m.shoulderHip.toFixed(2)}, ${m.silhouette.label.toLowerCase()}`,
      `${SHOULDER_HIP.wideHips.toFixed(2)} hips 15% wider than shoulders · 1.00 equal · ${SHOULDER_HIP.broadShoulders.toFixed(2)} shoulders 15% wider than hips.`
    ),
    measurement(
      "Waist-to-hip width ratio",
      m.waistHip.toFixed(2),
      `${WAIST_HIP.cinched.toFixed(2)} extremely narrow, cinched waist · 0.70 classic hourglass · 0.80 gently defined · 0.90 straight · ${WAIST_HIP.full.toFixed(2)} waist as wide as the hips.`
    ),
    measurement(
      "Bust",
      `${BUST[b.bust].label.toLowerCase()} (level ${b.bust + 1} of ${BUST.length})`,
      `${BUST.map((x, i) => `${i + 1} ${x.label.toLowerCase()}`).join(" · ")}. Sized relative to her own frame, so a large bust on a slim body stays proportional to that body.`
    ),
    measurement(
      "Glutes",
      `${GLUTES[b.glutes].label.toLowerCase()} (level ${b.glutes + 1} of ${GLUTES.length})`,
      `${GLUTES.map((x, i) => `${i + 1} ${x.label.toLowerCase()}`).join(" · ")}. Also relative to her frame.`
    ),
  ].join("\n");
}

/** Label / value rows for showing the body in the UI, with the same numbers the prompt carries. */
export function describeBody(b: BodyValues, m: BodyMetrics = deriveMetrics(b)): readonly LabelledRow[] {
  return [
    ["Height", `${heightWithCm(b.heightIn)} · ${m.heightBand.label}`],
    ["Build", `${m.build.label} · BMI ${m.bmiAtReference.toFixed(1)} @ ${feetInches(REFERENCE_HEIGHT_IN)} · ${m.musclePct}% muscle`],
    ["Silhouette", `${m.silhouette.label} · shoulder:hip ${m.shoulderHip.toFixed(2)} · waist:hip ${m.waistHip.toFixed(2)}`],
    ["Bust", `${BUST[b.bust].label} (${b.bust + 1}/${BUST.length})`],
    ["Glutes", `${GLUTES[b.glutes].label} (${b.glutes + 1}/${GLUTES.length})`],
  ];
}
