import sharp from "sharp";
import { findPhotos } from "./findPhotos";

/** Cuts a collage, given as a file's path or its bytes, into its photos; the main one comes first. Runs on the server and in scripts. */
export async function cropPhotos(collage: string | Buffer, format: "png" | "webp"): Promise<Buffer[]> {
  const { data, info } = await sharp(collage).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const raw = { width, height, channels };
  return Promise.all(
    findPhotos({ data, ...raw }).map((photo) => {
      const cropped = sharp(data, { raw }).extract(photo);
      return (format === "png" ? cropped.png() : cropped.webp({ quality: 92 })).toBuffer();
    })
  );
}
