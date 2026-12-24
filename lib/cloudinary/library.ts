import type { GenerationRecord, LibraryItem } from "@/types/library";
import type { CloudinaryConfig } from "./config";
import { API_TIMEOUT_MS, LIBRARY_TAG, RECORD_FOLDER } from "./config";
import { basicAuthHeader } from "./signing";

export const LIBRARY_PAGE_SIZE = 24;
const THUMB_TRANSFORM = "c_limit,w_480,f_auto,q_auto";
/** A record is a few KB of text — anything far beyond that isn't ours. */
const MAX_RECORD_BYTES = 512 * 1024;

interface SearchResource {
  public_id: string;
  secure_url: string;
  width: number;
  height: number;
  created_at: string;
  context?: { custom?: Record<string, string> } | Record<string, string>;
}

interface SearchResponse {
  resources?: SearchResource[];
  next_cursor?: string;
  error?: { message?: string };
}

/** The Search API reports context either flat or under `custom`, depending on the account's API version. */
function contextOf(resource: SearchResource): Record<string, string> {
  const context = resource.context;
  if (!context) return {};
  const custom = (context as { custom?: Record<string, string> }).custom;
  return custom ?? (context as Record<string, string>);
}

function toItem(resource: SearchResource): LibraryItem {
  const context = contextOf(resource);
  return {
    id: context.id ?? resource.public_id.split("/").pop() ?? resource.public_id,
    createdAt: context.created ?? resource.created_at,
    url: resource.secure_url,
    thumbUrl: resource.secure_url.replace("/upload/", `/upload/${THUMB_TRANSFORM}/`),
    width: resource.width,
    height: resource.height,
    seed: context.seed ?? "",
    artStyle: context.style ?? "",
    composition: context.comp ?? "",
    ratio: context.ratio ?? "",
  };
}

/** One newest-first page of saved images. */
export async function searchLibrary(
  config: CloudinaryConfig,
  cursor: string | null
): Promise<{ items: LibraryItem[]; nextCursor: string | null }> {
  const response = await fetch(`https://api.cloudinary.com/v1_1/${config.cloudName}/resources/search`, {
    method: "POST",
    headers: { Authorization: basicAuthHeader(config), "Content-Type": "application/json" },
    body: JSON.stringify({
      expression: `resource_type:image AND tags=${LIBRARY_TAG}`,
      sort_by: [{ created_at: "desc" }],
      max_results: LIBRARY_PAGE_SIZE,
      with_field: ["context"],
      ...(cursor ? { next_cursor: cursor } : {}),
    }),
    signal: AbortSignal.timeout(API_TIMEOUT_MS),
    cache: "no-store",
  });
  const body = (await response.json().catch(() => ({}))) as SearchResponse;
  if (!response.ok) throw new Error(body.error?.message ?? `Cloudinary search failed (${response.status})`);
  return { items: (body.resources ?? []).map(toItem), nextCursor: body.next_cursor ?? null };
}

/** Reads one record's JSON from the CDN. `id` must already be validated as a UUID. */
export async function fetchRecord(config: CloudinaryConfig, id: string): Promise<GenerationRecord> {
  const url = `https://res.cloudinary.com/${config.cloudName}/raw/upload/${RECORD_FOLDER}/${id}.json`;
  const response = await fetch(url, { signal: AbortSignal.timeout(API_TIMEOUT_MS), cache: "no-store" });
  if (!response.ok) throw new Error(`Record not found (${response.status}).`);
  const text = await response.text();
  if (text.length > MAX_RECORD_BYTES) throw new Error("Record is unexpectedly large.");
  const record = JSON.parse(text) as Partial<GenerationRecord>;
  if (record.id !== id || typeof record.prompt !== "string") throw new Error("Record is malformed.");
  return record as GenerationRecord;
}
