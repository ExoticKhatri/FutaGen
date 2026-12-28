"use client";

import { memo, useCallback, useEffect, useState } from "react";
import { ImageOff } from "lucide-react";
import { TEXT_BUTTON, TOUCH_TARGET } from "@/utils/buttons";
import Empty from "@/components/ui/display/Empty";
import Note from "@/components/ui/display/Note";
import { libraryScroll, useLibrary } from "@/hooks/library/useLibrary";
import type { LibraryItem, SaveOutcome } from "@/types/library";
import LibraryDetail from "./LibraryDetail";
import MasonryGrid from "./MasonryGrid";
import MasonrySkeleton from "./MasonrySkeleton";

/** In the detail view, older images are loaded once this few are left after the open one. */
const PRELOAD_ITEMS = 3;

interface LibraryTabProps {
  /** The image shown in detail, or null for the grid. */
  openItem: LibraryItem | null;
  onOpenItem: (item: LibraryItem | null) => void;
  onUseSeed: (seed: string) => void;
  canUseSeed: boolean;
  /** How the latest generation was saved; a new one means there are new images to show. */
  latestSave: SaveOutcome | null;
}

/** Every generated image that was saved to Cloudinary, newest first, as a masonry that fills the panel. */
// Memoised: the panel re-renders on every seed change, and none of that is the library's concern.
export default memo(function LibraryTab({ openItem, onOpenItem, onUseSeed, canUseSeed, latestSave }: LibraryTabProps) {
  const { items, nextCursor, loading, error, loadMore, retry, removeItem } = useLibrary(latestSave);
  const [lastViewed, setLastViewed] = useState<string | null>(null);

  // Stable, so the memoised tiles don't all re-render when a page arrives.
  const open = useCallback(
    (item: LibraryItem) => {
      setLastViewed(item.id);
      onOpenItem(item);
    },
    [onOpenItem]
  );

  const index = openItem ? items.findIndex((item) => item.id === openItem.id) : -1;
  const nearEnd = index >= 0 && index >= items.length - PRELOAD_ITEMS;
  // The grid isn't there to load more by scrolling, so "Next" would stop at the last loaded image.
  useEffect(() => {
    if (nearEnd) loadMore();
  }, [nearEnd, loadMore]);

  if (openItem) {
    const previous = index > 0 ? items[index - 1] : undefined;
    const next = index >= 0 ? items[index + 1] : undefined;
    return (
      <LibraryDetail
        item={openItem}
        onBack={() => onOpenItem(null)}
        onPrevious={previous && (() => open(previous))}
        onNext={next && (() => open(next))}
        onDeleted={(id) => {
          removeItem(id);
          if (id === openItem.id) onOpenItem(null);
        }}
        onUseSeed={onUseSeed}
        canUseSeed={canUseSeed}
      />
    );
  }

  const retryButton = (label: string) => (
    <button type="button" onClick={retry} className={`${TEXT_BUTTON} ${TOUCH_TARGET}`}>
      {label}
    </button>
  );

  if (items.length === 0) {
    if (loading) return <MasonrySkeleton />;
    return (
      <Empty
        danger={!!error}
        icon={error ? undefined : <ImageOff size={18} />}
        action={error ? retryButton("Retry") : nextCursor && retryButton("Load older")}
      >
        {error ?? "Nothing saved yet"}
      </Empty>
    );
  }

  return (
    <>
      <MasonryGrid
        items={items}
        // After a failure, loading more waits for Retry so a failing server isn't hammered.
        hasMore={nextCursor !== null && !error}
        loading={loading}
        onLoadMore={loadMore}
        onOpen={open}
        scrollTopRef={libraryScroll}
        focusId={lastViewed}
      />
      {error && (
        <div className="flex shrink-0 flex-col items-center gap-2 pt-2 text-center">
          <Note danger>{error}</Note>
          {retryButton("Retry")}
        </div>
      )}
    </>
  );
});
