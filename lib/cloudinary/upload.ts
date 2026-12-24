import type { CloudinaryConfig } from "./config";
import { API_TIMEOUT_MS, IMAGE_FOLDER, LIBRARY_TAG, RECORD_FOLDER } from "./config";
import { encodeContext, signParams } from "./signing";

export interface UploadedImage {
  publicId: string;
  url: string;
  width: number;
  height: number;
  bytes: number;
  format: string;
}

interface CloudinaryUploadResponse {
  public_id?: string;
  secure_url?: string;
  width?: number;
  height?: number;
  bytes?: number;
  format?: string;
  error?: { message?: string };
}

async function signedUpload(
  config: CloudinaryConfig,
  resourceType: "image" | "raw",
  params: Record<string, string | number>,
  file: Blob,
  filename: string
): Promise<CloudinaryUploadResponse> {
  const signed = { ...params, timestamp: Math.floor(Date.now() / 1000) };
  const form = new FormData();
  for (const [key, value] of Object.entries(signed)) form.append(key, String(value));
  form.append("api_key", config.apiKey);
  form.append("signature", signParams(signed, config.apiSecret));
  form.append("file", file, filename);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${config.cloudName}/${resourceType}/upload`, {
    method: "POST",
    body: form,
    signal: AbortSignal.timeout(API_TIMEOUT_MS),
  });
  const body = (await response.json().catch(() => ({}))) as CloudinaryUploadResponse;
  if (!response.ok) throw new Error(body.error?.message ?? `Cloudinary upload failed (${response.status})`);
  return body;
}

/** Uploads one generated image under `futagen/images/<id>`, tagged and carrying the small searchable fields. */
export async function uploadImage(
  config: CloudinaryConfig,
  id: string,
  bytes: Buffer,
  mimeType: string,
  context: Record<string, string>
): Promise<UploadedImage> {
  const body = await signedUpload(
    config,
    "image",
    { public_id: `${IMAGE_FOLDER}/${id}`, tags: LIBRARY_TAG, context: encodeContext(context) },
    new Blob([new Uint8Array(bytes)], { type: mimeType }),
    `${id}.img`
  );
  if (!body.public_id || !body.secure_url) throw new Error("Cloudinary returned an incomplete upload response.");
  return {
    publicId: body.public_id,
    url: body.secure_url,
    width: body.width ?? 0,
    height: body.height ?? 0,
    bytes: body.bytes ?? bytes.length,
    format: body.format ?? "",
  };
}

/** Uploads the full generation record as a raw JSON file next to its image. */
export async function uploadRecord(config: CloudinaryConfig, id: string, json: string): Promise<void> {
  await signedUpload(
    config,
    "raw",
    { public_id: `${RECORD_FOLDER}/${id}.json`, tags: LIBRARY_TAG },
    new Blob([json], { type: "application/json" }),
    `${id}.json`
  );
}
