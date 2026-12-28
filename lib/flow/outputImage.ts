import type { OutputImage } from "@/types/output";
import type { GeneratedImage } from "@/types/ai";

/** Builds the data URL once; a multi-megabyte string is too costly to rebuild on every render. */
export function toOutputImage({ imageBase64, mimeType }: GeneratedImage): OutputImage {
  const subtype = mimeType.split("/")[1] ?? "png";
  return { src: `data:${mimeType};base64,${imageBase64}`, extension: subtype === "jpeg" ? "jpg" : subtype };
}
