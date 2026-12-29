import "server-only";
import { setTimeout as wait } from "node:timers/promises";
import type { StoredImageInfo } from "@/types/library";
import { type CloudinaryConfig, API_TIMEOUT_MS, IMAGE_FOLDER, LIBRARY_TAG, PHOTO_TAG, PHOTO_TRANSFORM, photoPublicId, PROFILE_FOLDER, PROFILE_TAG, RECORD_FOLDER } from "./config";
import { isBrief, StorageError, storageHttpError } from "./errors";
import { encodeContext, signParams } from "./signing";

interface CloudinaryUploadResponse {
  public_id?: string;
  secure_url?: string;
  width?: number;
  height?: number;
  bytes?: number;
  format?: string;
  error?: { message?: string };
}

const RETRY_WAIT_MS = 500;

interface Upload {
  resourceType: "image" | "raw";
  /** Always names the `public_id`, so sending the same upload twice stores one file. */
  params: Record<string, string | number>;
  file: Blob;
  filename: string;
}

async function send(config: CloudinaryConfig, { resourceType, params, file, filename }: Upload): Promise<CloudinaryUploadResponse> {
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
  if (!response.ok) throw storageHttpError(response.status, body.error?.message);
  return body;
}

/** Uploads a file, trying once more after a short outage: the images were paid for and exist nowhere else. */
async function signedUpload(config: CloudinaryConfig, upload: Upload): Promise<CloudinaryUploadResponse> {
  try {
    return await send(config, upload);
  } catch (error: unknown) {
    if (!isBrief(error)) throw error;
    await wait(RETRY_WAIT_MS);
    return send(config, upload);
  }
}

async function storeImage(config: CloudinaryConfig, bytes: Buffer, mimeType: string, params: Upload["params"]): Promise<StoredImageInfo> {
  const file = new Blob([new Uint8Array(bytes)], { type: mimeType });
  const body = await signedUpload(config, { resourceType: "image", params, file, filename: "image.img" });
  if (!body.public_id || !body.secure_url) throw new StorageError("Cloudinary returned an incomplete upload response.");
  return {
    publicId: body.public_id,
    url: body.secure_url,
    width: body.width ?? 0,
    height: body.height ?? 0,
    bytes: body.bytes ?? bytes.length,
    format: body.format ?? "",
  };
}

/** Uploads one generated image under `futagen/images/<id>`, tagged and carrying the small searchable fields. */
export const uploadImage = (config: CloudinaryConfig, id: string, bytes: Buffer, mimeType: string, context: Record<string, string>): Promise<StoredImageInfo> =>
  storeImage(config, bytes, mimeType, { public_id: `${IMAGE_FOLDER}/${id}`, tags: LIBRARY_TAG, context: encodeContext(context) });

/** Uploads one photo of a demon; number 1 is her main one. */
export const uploadPhoto = (config: CloudinaryConfig, id: string, number: number, bytes: Buffer, mimeType: string): Promise<StoredImageInfo> =>
  storeImage(config, bytes, mimeType, { public_id: photoPublicId(id, number), tags: PHOTO_TAG, eager: PHOTO_TRANSFORM, eager_async: "true" });

async function storeJson(config: CloudinaryConfig, folder: string, id: string, tag: string, json: string): Promise<void> {
  await signedUpload(config, {
    resourceType: "raw",
    params: { public_id: `${folder}/${id}.json`, tags: tag },
    file: new Blob([json], { type: "application/json" }),
    filename: `${id}.json`,
  });
}

/** Uploads the full generation record as a raw JSON file next to its image. */
export const uploadRecord = (config: CloudinaryConfig, id: string, json: string): Promise<void> => storeJson(config, RECORD_FOLDER, id, LIBRARY_TAG, json);

/** Uploads a demon's profile. She is in the feed from then on, so her photos have to be stored first. */
export const uploadProfile = (config: CloudinaryConfig, id: string, json: string): Promise<void> => storeJson(config, PROFILE_FOLDER, id, PROFILE_TAG, json);
