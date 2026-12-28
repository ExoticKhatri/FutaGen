"use client";

import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { ImageOff } from "lucide-react";
import { useColumnCount } from "@/hooks/library/useColumnCount";
import { distribute } from "@/lib/library/masonry";
import type { LibraryItem } from "@/types/library";
import ScrollFade from "@/components/ui/layout/ScrollFade";

/** Start loading the next page this far before the end of the list is reached. */
const PRELOAD_MARGIN_PX = 800;

interface MasonryGridProps {
  items: LibraryItem[];
  hasMore: boolean;
  loading: boolean;
  onLoadMore: () => void;
  onOpen: (item: LibraryItem) => void;
  /** Remembers the scroll position across opening a detail view and coming back. */
  scrollTopRef: RefObject<number>;
  /** The image last looked at, which gets focus back. */
  focusId: string | null;
}

const aspectOf = ({ width, height }: LibraryItem) => (width > 0 && height > 0 ? `${width} / ${height}` : "2 / 3");

/** One image. The box takes its final shape before the picture arrives, so nothing jumps while loading. */
const Tile = memo(function Tile({ item, onOpen }: { item: LibraryItem; onOpen: (item: LibraryItem) => void }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      data-item-id={item.id}
      title={`${item.artStyle} · ${new Date(item.createdAt).toLocaleString()}`}
      style={{ aspectRatio: aspectOf(item) }}
      className="group relative block w-full overflow-hidden rounded-xl border border-border bg-surface-raised/60 transition-colors hover:border-accent/40 focus-visible:border-accent focus-visible:outline-none"
    >
      {failed ? (
        <span className="flex h-full items-center justify-center text-muted">
          <ImageOff size={18} />
          <span className="sr-only">Preview unavailable, seed {item.seed}</span>
        </span>
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          ref={(el) => {
            // A cached image can finish loading before React attaches onLoad.
            if (el?.complete && el.naturalWidth > 0) setLoaded(true);
          }}
          src={item.thumbUrl}
          alt={`${item.artStyle} character, seed ${item.seed}`}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-[opacity,transform] duration-300 group-hover:scale-[1.03] ${loaded ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </button>
  );
});

/** Masonry of saved images (2 or 3 columns, by the panel's width) that fills its parent and loads more as you near the end. */
export default function MasonryGrid({ items, hasMore, loading, onLoadMore, onOpen, scrollTopRef, focusId }: MasonryGridProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const columns = useColumnCount(scrollerRef);
  const restored = useRef(false);
  const layout = useMemo(() => (columns ? distribute(items, columns) : []), [items, columns]);

  // Once the columns are settled, puts the scroll position and focus back where they were.
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (restored.current || !columns || !scroller) return;
    restored.current = true;
    scroller.scrollTop = scrollTopRef.current;
    // Focus that has moved elsewhere, such as to the dock, is left there.
    if (focusId && document.activeElement === document.body) {
      scroller.querySelector<HTMLButtonElement>(`[data-item-id="${CSS.escape(focusId)}"]`)?.focus({ preventScroll: true });
    }
  }, [columns, scrollTopRef, focusId]);

  // Re-armed whenever the list grows, so a page that still leaves the end in view triggers the next one.
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || loading) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) onLoadMore();
      },
      { root: scrollerRef.current, rootMargin: `0px 0px ${PRELOAD_MARGIN_PX}px 0px` }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loading, items.length, onLoadMore]);

  return (
    <ScrollFade
      ref={scrollerRef}
      onScroll={(e) => {
        scrollTopRef.current = e.currentTarget.scrollTop;
      }}
    >
      <div className="flex gap-2">
        {layout.map((column, c) => (
          <div key={c} className="flex min-w-0 flex-1 flex-col gap-2">
            {column.map((item) => (
              <Tile key={item.id} item={item} onOpen={onOpen} />
            ))}
          </div>
        ))}
      </div>
      <div ref={sentinelRef} className="flex h-6 items-center justify-center">
        {loading && (
          <span role="status" className="h-1 w-8 animate-pulse rounded-full bg-border">
            <span className="sr-only">Loading more</span>
          </span>
        )}
      </div>
    </ScrollFade>
  );
}
