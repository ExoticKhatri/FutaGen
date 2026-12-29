/**
 * Cuts Profile mode collages into their separate photos.
 *
 *   bun run split path/to/image.png  one image, or a folder of them; give as many as you like
 *
 * The photos go to a "cropped" folder beside the collage, one folder per collage: 1.png is the main photo.
 * The collages themselves are never changed.
 */
import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { cropPhotos } from "../lib/collage/cropPhotos";
import { PHOTO_COUNTS } from "../lib/profile/photoPlan";

const IMAGE = /\.(?:png|jpe?g|webp)$/i;

async function imagesIn(input: string): Promise<string[]> {
  if (!(await stat(input)).isDirectory()) return [input];
  return (await readdir(input)).filter((name) => IMAGE.test(name)).sort().map((name) => path.join(input, name));
}

/** Returns false when the result needs a look. */
async function split(file: string): Promise<boolean> {
  const photos = await cropPhotos(file, "png");
  const expected = PHOTO_COUNTS.some((count) => count === photos.length);
  const name = path.basename(file);
  if (photos.length < 2) {
    console.error(`${name}: no collage lines found, nothing written`);
    return false;
  }
  const folder = path.join(path.dirname(file), "cropped", path.parse(file).name);
  await mkdir(folder, { recursive: true });
  await Promise.all(photos.map((photo, i) => writeFile(path.join(folder, `${i + 1}.png`), photo)));
  console.log(`${name}: ${photos.length} photos -> ${folder}${expected ? "" : `  (expected ${PHOTO_COUNTS.join(", ")}, please check)`}`);
  return expected;
}

async function splitSafely(file: string): Promise<boolean> {
  try {
    return await split(file);
  } catch (error) {
    console.error(`${file}: ${error instanceof Error ? error.message : "could not be read"}`);
    return false;
  }
}

const inputs = process.argv.slice(2);
if (inputs.length === 0) console.error("Say which image or folder to split: bun run split path/to/image.png");
let allGood = inputs.length > 0;
for (const input of inputs) {
  const files = await imagesIn(input).catch(() => []);
  if (files.length === 0) console.error(`${input}: no images found`);
  if (files.length === 0) allGood = false;
  for (const file of files) allGood = (await splitSafely(file)) && allGood;
}
if (!allGood) process.exitCode = 1;
