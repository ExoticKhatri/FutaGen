import { useCallback, useEffect, useRef, useState } from "react";
import { fetchLibraryPage } from "@/services/libraryService";
import type { LibraryItem } from "@/types/library";

interface LibraryState {
  items: LibraryItem[];
  nextCursor: string | null;
  loading: boolean;
  error: string | null;
}

const INITIAL: LibraryState = { items: [], nextCursor: null, loading: true, error: null };

/** Newest-first pages of saved images, loaded on mount, with refresh and load-more. */
export function useLibrary() {
  const [state, setState] = useState<LibraryState>(INITIAL);
  // Only the latest request may write state, so a slow refresh can't overwrite a newer one.
  const requestId = useRef(0);

  const load = useCallback(async (cursor: string | null) => {
    const id = ++requestId.current;
    const page = await fetchLibraryPage(cursor);
    if (id !== requestId.current) return;
    setState((prev) => ({
      items: cursor ? [...prev.items, ...page.items] : page.items,
      nextCursor: page.nextCursor,
      loading: false,
      error: page.error,
    }));
  }, []);

  useEffect(() => {
    void load(null);
  }, [load]);

  const refresh = useCallback(() => {
    setState({ ...INITIAL });
    void load(null);
  }, [load]);

  const loadMore = useCallback(() => {
    if (!state.nextCursor || state.loading) return;
    setState((prev) => ({ ...prev, loading: true }));
    void load(state.nextCursor);
  }, [load, state.nextCursor, state.loading]);

  /** Drops an item from the loaded list after it was deleted from storage. */
  const removeItem = useCallback((id: string) => {
    setState((prev) => ({ ...prev, items: prev.items.filter((item) => item.id !== id) }));
  }, []);

  return { ...state, refresh, loadMore, removeItem };
}
