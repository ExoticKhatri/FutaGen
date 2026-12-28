"use client";

import { memo, useEffect, useRef } from "react";
import { css, gamutAt, wrapHue } from "@/lib/skin/colour";
import { STEP_MAX } from "@/lib/skin/model";
import { lerp } from "@/utils/math";

const HUE_STOPS = 12;
/** Painted this small and stretched. As a full-size CSS gradient, every change cost the graphics card a slow redraw. */
const WIDTH = 100;
const HEIGHT = 80;
/** The graph's dot stops a little short of the edges, and so do the colours. */
const INSET = 2;

function paint(context: CanvasRenderingContext2D, score: number, saturation: number): void {
  const { hue, saturation: s, lightness } = gamutAt(score);
  const strength = lerp(s.min, s.max, saturation / STEP_MAX);
  const across = context.createLinearGradient(INSET, 0, WIDTH - INSET, 0);
  for (let i = 0; i <= HUE_STOPS; i++) {
    across.addColorStop(i / HUE_STOPS, css({ h: wrapHue(lerp(hue.min, hue.max, i / HUE_STOPS)), s: strength, l: 50 }));
  }

  // Pure hues with white fading in above the middle lightness and black below it.
  const middle = (50 - lightness.min) / (lightness.max - lightness.min);
  const upwards = context.createLinearGradient(0, HEIGHT - INSET, 0, INSET);
  upwards.addColorStop(0, `rgb(0 0 0 / ${1 - (2 * lightness.min) / 100})`);
  upwards.addColorStop(middle, "rgb(0 0 0 / 0)");
  upwards.addColorStop(middle, "rgb(255 255 255 / 0)");
  upwards.addColorStop(1, `rgb(255 255 255 / ${(2 * lightness.max) / 100 - 1})`);

  for (const fill of [across, upwards]) {
    context.fillStyle = fill;
    context.fillRect(0, 0, WIDTH, HEIGHT);
  }
}

/** The colours behind the skin colour graph: every hue and lightness the score allows at this saturation. */
export default memo(function ColourBackdrop({ score, saturation }: { score: number; saturation: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    // Keeps the painting on the processor, where something this small takes no time.
    const context = ref.current?.getContext("2d", { willReadFrequently: true });
    if (context) paint(context, score, saturation);
  }, [score, saturation]);
  return <canvas ref={ref} width={WIDTH} height={HEIGHT} aria-hidden className="absolute inset-0 size-full rounded-[7px]" />;
});
