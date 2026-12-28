import { useCallback, useEffect, useRef, useState } from "react";
import { applyPage, type LibraryState, type LoadedPages, type PageRequest } from "@/lib/library/pages";
import { fetchLibraryPage } from "@/services/libraryService";
import type { LibraryItem, SaveOutcome } from "@/types/library";
import { forgetLibraryRecord } from "./useLibraryRecord";

/** Cloudinary's search can miss a new image at first, so the list is checked once more after this long. */
const RECHECK_MS = 12_000;

// Kept outside the hook so the list and scroll position survive leaving the tab (until the page is reloaded).
let cache: LoadedPages | null = null;
/** Cloudinary's search can lag behind a delete, so deleted images are also filtered out here. */
const deletedIds = new Set<string>();
/** The latest save that has had its second check. */
let recheckedFor: SaveOutcome | null = null;
export const libraryScroll = { current: 0 };

const remaining = (items: LibraryItem[]) => items.filter((item) => !deletedIds.has(item.id));

const initialState = (): LibraryState => ({
  items: remaining(cache?.items ?? []),
  nextCursor: cache?.nextCursor ?? null,
  loading: true,
  error: null,
});

/**
 * Newest-first pages of saved images with load-more. Opening the tab shows what was loaded before
 * and checks for newer images in the background, as does every new `latestSave`.
 */
export function useLibrary(latestSave: SaveOutcome | null) {
  const [state, setState] = useState<LibraryState>(initialState);
  // Only the latest request may write state, so a slow refresh can't overwrite a newer one.
  const requestId = useRef(0);
  /** The page last asked for (null is the first), so a failed one can be asked for again. */
  const lastCursor = useRef<string | null>(null);

  const load = useCallback(async (cursor: string | null) => {
    const id = ++requestId.current;
    lastCursor.current = cursor;
    const asked = await fetchLibraryPage(cursor);
    if (id !== requestId.current) return;
    // An expired cursor can't be retried: the list starts again from the newest images.
    const page = asked.expired ? await fetchLibraryPage(null) : asked;
    const kind: PageRequest = asked.expired ? "restart" : cursor ? "older" : "refresh";
    if (id !== requestId.current) return;
    setState((prev) => applyPage(prev, { ...page, items: remaining(page.items) }, kind));
  }, []);

  useEffect(() => {
    void load(null);
    if (!latestSave?.saved || latestSave === recheckedFor) return;
    const timer = setTimeout(() => {
      recheckedFor = latestSave;
      void load(null);
    }, RECHECK_MS);
    return () => clearTimeout(timer);
  }, [load, latestSave]);

  useEffect(() => {
    cache = { items: state.items, nextCursor: state.nextCursor };
  }, [state.items, state.nextCursor]);

  const request = useCallback(
    (cursor: string | null) => {
      setState((prev) => ({ ...prev, loading: true, error: null }));
      void load(cursor);
    },
    [load]
  );

  const loadMore = useCallback(() => {
    if (state.nextCursor && !state.loading && !state.error) request(state.nextCursor);
  }, [request, state.nextCursor, state.loading, state.error]);

  /** Asks again for the page that failed; with nothing failed, for the next older one. */
  const retry = useCallback(() => {
    request(state.error ? lastCursor.current : state.nextCursor);
  }, [request, state.error, state.nextCursor]);

  /** Drops an item and its details after it was deleted from storage, fetching older ones if that emptied the list. */
  const removeItem = useCallback(
    (id: string) => {
      deletedIds.add(id);
      forgetLibraryRecord(id);
      setState((prev) => ({ ...prev, items: remaining(prev.items) }));
      if (state.nextCursor && remaining(state.items).length === 0) request(state.nextCursor);
    },
    [request, state.items, state.nextCursor]
  );

  return { ...state, loadMore, retry, removeItem };
}
