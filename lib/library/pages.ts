import type { LibraryItem, LibraryPage } from "@/types/library";

/** The newest-first images loaded so far, and where the next older page starts. */
export interface LoadedPages {
  items: LibraryItem[];
  nextCursor: string | null;
}

export interface LibraryState extends LoadedPages {
  loading: boolean;
  error: string | null;
}

/** Why a page was asked for: the newest images again, the next older ones, or the whole list anew. */
export type PageRequest = "refresh" | "older" | "restart";

/**
 * Folds a freshly fetched first page into what was already loaded. New images appear on top and the older
 * pages are kept. If the two no longer meet (more than a page is new), only the fresh page is kept.
 */
export function mergeFirstPage(loaded: LoadedPages, fresh: LoadedPages): LoadedPages {
  const freshIds = new Set(fresh.items.map((item) => item.id));
  // No next page means the fresh one is the whole library.
  if (!fresh.nextCursor || !loaded.items.some((item) => freshIds.has(item.id))) return fresh;
  const oldest = fresh.items[fresh.items.length - 1].createdAt;
  const older = loaded.items.filter((item) => !freshIds.has(item.id) && item.createdAt <= oldest);
  if (older.length === 0) return fresh;
  return { items: [...fresh.items, ...older], nextCursor: loaded.nextCursor };
}

/** Adds an older page to the end, leaving out anything already in the list. */
function appendPage(loaded: LoadedPages, older: LoadedPages): LoadedPages {
  const known = new Set(loaded.items.map((item) => item.id));
  return { items: [...loaded.items, ...older.items.filter((item) => !known.has(item.id))], nextCursor: older.nextCursor };
}

/** The list after an answer has arrived. A failed one leaves the images and the cursor as they were. */
export function applyPage(state: LibraryState, page: LibraryPage, request: PageRequest): LibraryState {
  if (page.error) return { ...state, loading: false, error: page.error };
  const fresh = { items: page.items, nextCursor: page.nextCursor };
  const next = request === "restart" ? fresh : request === "older" ? appendPage(state, fresh) : mergeFirstPage(state, fresh);
  return { ...next, loading: false, error: null };
}
