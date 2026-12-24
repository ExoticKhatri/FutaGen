import { deleteLibraryImage, getLibraryRecord, listLibraryPage } from "@/actions/library";
import type { DeleteResult, LibraryPage, LibraryRecordResult } from "@/types/library";

/** Components read the saved library through here, never through actions/* directly. */

export function fetchLibraryPage(cursor: string | null = null): Promise<LibraryPage> {
  return listLibraryPage(cursor);
}

export function fetchLibraryRecord(id: string): Promise<LibraryRecordResult> {
  return getLibraryRecord(id);
}

export function removeLibraryImage(id: string): Promise<DeleteResult> {
  return deleteLibraryImage(id);
}
