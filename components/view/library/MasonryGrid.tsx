"use client";

import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { useMinWidth } from "@/hooks/useMinWidth";
import { distribute } from "@/lib/library/masonry";
import type { LibraryItem } from "@/types/library";
import { EdgeFades, FADE_PADDING } from "../parts";

/** Same breakpoint at which the page puts the panels side by side. */
const WIDE_BREAKPOINT_PX = 768;
const WIDE_COLUMNS = 3;
const NARROW_COLUMNS = 2;
/** Start loading the next page this far before the end of the list is reached. */
const PRELOAD_MARGIN_PX = 800;

interface MasonryGridProps {
  items: LibraryItem[];
  hasMore: boolean;
  loading: boolean;
  onLoadMore: () => void;
  onOpen: (item: LibraryItem) => void;
  /** Remembers the scroll position across opening a detail view and coming back. */
  scrollTopRef: MutableRefObject<number>;
}

const aspectOf = ({ width, height }: LibraryItem) => (width > 0 && height > 0 ? `${width} / ${height}` : "2 / 3");

/** One image. The box takes its final shape before the picture arrives, so nothing jumps while loading. */
const Tile = memo(function Tile({ item, onOpen }: { item: LibraryItem; onOpen: (item: LibraryItem) => void }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      title={`${item.artStyle} · ${new Date(item.createdAt).toLocaleString()}`}
      style={{ aspectRatio: aspectOf(item) }}
      className="group relative block w-full overflow-hidden rounded-xl border border-border bg-surface-raised/60 transition-colors hover:border-accent/40 focus-visible:border-accent focus-visible:outline-none"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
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
        className={`h-full w-full object-cover transition-[opacity,transform] duration-300 group-hover:scale-[1.03] ${loaded ? "opacity-100" : "opacity-0"}`}
      />
    </button>
  );
});

/** Placeholder tiles with varied heights, shown in the same columns while the first page loads. */
const SKELETON_ASPECTS = ["2 / 3", "3 / 4", "1 / 1", "3 / 4", "2 / 3", "4 / 5"] as const;

export function MasonrySkeleton() {
  const columns = useMinWidth(WIDE_BREAKPOINT_PX) ? WIDE_COLUMNS : NARROW_COLUMNS;
  return (
    <div aria-hidden className="relative min-h-0 flex-1">
      <div className={`flex h-full gap-2 overflow-hidden ${FADE_PADDING}`}>
        {Array.from({ length: columns }, (_, c) => (
          <div key={c} className="flex min-w-0 flex-1 flex-col gap-2">
            {Array.from({ length: 4 }, (_, r) => (
              <div
                key={r}
                style={{ aspectRatio: SKELETON_ASPECTS[(c * 2 + r) % SKELETON_ASPECTS.length] }}
                className="animate-pulse rounded-xl border border-border bg-surface-raised/60"
              />
            ))}
          </div>
        ))}
      </div>
      <EdgeFades />
    </div>
  );
}

/** Masonry of saved images (3 columns wide, 2 narrow) that fills its parent and loads more as you near the end. */
export default function MasonryGrid({ items, hasMore, loading, onLoadMore, onOpen, scrollTopRef }: MasonryGridProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const columns = useMinWidth(WIDE_BREAKPOINT_PX) ? WIDE_COLUMNS : NARROW_COLUMNS;
  const layout = useMemo(() => distribute(items, columns), [items, columns]);

  useLayoutEffect(() => {
    if (scrollerRef.current) scrollerRef.current.scrollTop = scrollTopRef.current;
  }, [scrollTopRef]);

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
    <div className="relative min-h-0 flex-1">
      {/* Padded by the fade height, so the first and last rows rest clear of the blur and only enter it while scrolling. */}
      <div
        ref={scrollerRef}
        onScroll={(e) => {
          scrollTopRef.current = e.currentTarget.scrollTop;
        }}
        className={`h-full overflow-y-auto ${FADE_PADDING}`}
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
          {loading && <span className="h-1 w-8 animate-pulse rounded-full bg-border" />}
        </div>
      </div>
      <EdgeFades />
    </div>
  );
}
