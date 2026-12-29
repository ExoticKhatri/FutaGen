/**
 * Finds the photos of a Profile mode collage: plain rectangles separated by straight magenta lines.
 * Works on raw pixels, so it knows nothing about files or image libraries.
 */
export interface Pixels {
  data: Uint8Array;
  width: number;
  height: number;
  /** Bytes per pixel: red, green and blue first. */
  channels: number;
}

export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** From the first pixel to the one after the last. */
type Span = readonly [from: number, to: number];
interface Region {
  x: Span;
  y: Span;
}

/** How far red and blue must stand above green. The lines measure about 245, their blurred edges less, pink flowers and purple skies far less. */
const LINE_STRENGTH = 120;
const EDGE_STRENGTH = 50;
/** Red and blue are equal in magenta, unlike in pink and violet. */
const MAX_RED_BLUE_GAP = 70;
/** So much of a row or column is magenta when it belongs to a line. The rest allows for something that crosses it. */
const LINE_SHARE = 0.9;
/** Thinnest line, as a share of the sheet's width. They are drawn at about 1 percent. */
const MIN_LINE = 0.003;
/** Anything smaller is not a photo. */
const MIN_PHOTO_SIDE = 0.05;
/** An edge row with more magenta than this is still part of the blurred line. */
const MAX_EDGE_SHARE = 0.02;
/** Most that is trimmed off a side for that, as a share of the sheet's width. */
const MAX_TRIM = 0.004;
/** Taken off every side at the end, for the last trace of colour. */
const FINAL_TRIM = 2;

const sizeOf = ([from, to]: Span): number => to - from;

function isMagenta({ data, width, channels }: Pixels, x: number, y: number, strength: number): boolean {
  const i = (y * width + x) * channels;
  const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
  return Math.min(r, b) - g > strength && Math.abs(r - b) < MAX_RED_BLUE_GAP;
}

/** How much of one row or column of a region is magenta, from 0 to 1. */
function magentaShare(pixels: Pixels, region: Region, axis: "x" | "y", at: number, strength: number): number {
  const [from, to] = axis === "x" ? region.y : region.x;
  let count = 0;
  for (let i = from; i < to; i++) {
    if (axis === "x" ? isMagenta(pixels, at, i, strength) : isMagenta(pixels, i, at, strength)) count++;
  }
  return count / (to - from);
}

/** The parts of a region between the lines that run right across it. */
function partsAlong(pixels: Pixels, region: Region, axis: "x" | "y"): Span[] {
  const [from, to] = region[axis];
  const minLine = Math.max(2, pixels.width * MIN_LINE);
  const parts: Span[] = [];
  let partStart = from;
  let lineStart: number | null = null;
  for (let at = from; at <= to; at++) {
    const onLine = at < to && magentaShare(pixels, region, axis, at, LINE_STRENGTH) >= LINE_SHARE;
    if (onLine) {
      lineStart ??= at;
    } else if (lineStart !== null) {
      // Thinner ones are something in the photo, except at its edge, where they are the rest of a line.
      if (at - lineStart >= minLine || lineStart === from || at === to) {
        parts.push([partStart, lineStart]);
        partStart = at;
      }
      lineStart = null;
    }
  }
  parts.push([partStart, to]);
  return parts.filter((part) => sizeOf(part) >= pixels.width * MIN_PHOTO_SIDE);
}

/** Cuts along whichever lines cross the region, then does the same inside every piece until nothing is left to cut. */
function cut(pixels: Pixels, region: Region): Region[] {
  for (const axis of ["x", "y"] as const) {
    const parts = partsAlong(pixels, region, axis);
    const [only] = parts;
    const unchanged = parts.length === 1 && sizeOf(only) === sizeOf(region[axis]);
    if (!unchanged) return parts.flatMap((part) => cut(pixels, { ...region, [axis]: part }));
  }
  return [region];
}

/** Moves each side inwards past the blurred edge of the line. */
function trim(pixels: Pixels, region: Region): Region {
  const most = Math.round(pixels.width * MAX_TRIM);
  const inset = (axis: "x" | "y", start: number, step: 1 | -1): number => {
    let moved = 0;
    while (moved < most && magentaShare(pixels, region, axis, start + step * moved, EDGE_STRENGTH) > MAX_EDGE_SHARE) moved++;
    return moved + FINAL_TRIM;
  };
  const shrink = (axis: "x" | "y"): Span => {
    const [from, to] = region[axis];
    return [from + inset(axis, from, 1), to - inset(axis, to - 1, -1)];
  };
  return { x: shrink("x"), y: shrink("y") };
}

const areaOf = ({ width, height }: Rect): number => width * height;

/** Every photo in the collage: the largest, which is the main one, first, and the others column by column. */
export function findPhotos(pixels: Pixels): Rect[] {
  const photos = cut(pixels, { x: [0, pixels.width], y: [0, pixels.height] })
    .map((region) => trim(pixels, region))
    .map(({ x, y }) => ({ left: x[0], top: y[0], width: sizeOf(x), height: sizeOf(y) }));
  if (photos.length === 0) return [];
  const main = photos.reduce((largest, photo) => (areaOf(photo) > areaOf(largest) ? photo : largest));
  const others = photos.filter((photo) => photo !== main).sort((a, b) => a.left - b.left || a.top - b.top);
  return [main, ...others];
}
