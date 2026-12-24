"use server";

import { getCloudinaryConfig, NOT_CONFIGURED_MESSAGE } from "@/lib/cloudinary/config";
import { deleteLibraryEntry } from "@/lib/cloudinary/delete";
import { fetchRecord, searchLibrary } from "@/lib/cloudinary/library";
import { CURSOR_PATTERN, UUID_PATTERN } from "@/lib/library/validateMeta";
import type { DeleteResult, LibraryPage, LibraryRecordResult } from "@/types/library";

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown error";
}

/** One newest-first page of saved images; pass the previous page's `nextCursor` for the next one. */
export async function listLibraryPage(cursor: string | null = null): Promise<LibraryPage> {
  const config = getCloudinaryConfig();
  if (!config) return { items: [], nextCursor: null, error: NOT_CONFIGURED_MESSAGE };
  if (cursor !== null && !CURSOR_PATTERN.test(cursor)) {
    return { items: [], nextCursor: null, error: "Invalid page cursor." };
  }
  try {
    return { ...(await searchLibrary(config, cursor)), error: null };
  } catch (error) {
    console.error("Library list failed:", messageOf(error));
    return { items: [], nextCursor: null, error: `Couldn't load the library: ${messageOf(error)}` };
  }
}

/** The full saved details (prompts, traits, body, settings) for one image. */
export async function getLibraryRecord(id: string): Promise<LibraryRecordResult> {
  const config = getCloudinaryConfig();
  if (!config) return { record: null, error: NOT_CONFIGURED_MESSAGE };
  if (!UUID_PATTERN.test(id)) return { record: null, error: "Invalid image id." };
  try {
    return { record: await fetchRecord(config, id), error: null };
  } catch (error) {
    console.error("Library record fetch failed:", messageOf(error));
    return { record: null, error: messageOf(error) };
  }
}

/** Permanently removes one saved image together with all of its stored metadata. */
export async function deleteLibraryImage(id: string): Promise<DeleteResult> {
  const config = getCloudinaryConfig();
  if (!config) return { error: NOT_CONFIGURED_MESSAGE };
  if (!UUID_PATTERN.test(id)) return { error: "Invalid image id." };
  try {
    await deleteLibraryEntry(config, id);
    return { error: null };
  } catch (error) {
    console.error("Library delete failed:", messageOf(error));
    return { error: `Couldn't delete the image: ${messageOf(error)}` };
  }
}
