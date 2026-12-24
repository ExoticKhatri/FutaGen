"use client";

import { useState } from "react";
import { ImageOff, Loader2, RefreshCw } from "lucide-react";
import type { LibraryItem } from "@/types/library";
import LibraryDetail from "./library/LibraryDetail";
import { useLibrary } from "./library/useLibrary";

/** Every generated image that was saved to Cloudinary, newest first. */
export default function LibraryTab() {
  const { items, nextCursor, loading, error, refresh, loadMore, removeItem } = useLibrary();
  const [selected, setSelected] = useState<LibraryItem | null>(null);

  if (selected) {
    return (
      <LibraryDetail
        item={selected}
        onBack={() => setSelected(null)}
        onDeleted={() => {
          removeItem(selected.id);
          setSelected(null);
        }}
      />
    );
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-3">
      <div className="shrink-0 flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-[0.2em] text-muted">
          {items.length > 0 ? `${items.length}${nextCursor ? "+" : ""} saved` : "Library"}
        </span>
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          title="Refresh"
          className="rounded-sm border border-accent/10 p-1.5 text-accent/80 transition-all hover:bg-accent hover:text-accent-foreground disabled:opacity-30"
        >
          <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {error && <p className="shrink-0 rounded-sm border border-danger/20 bg-danger/5 p-3 text-[11px] text-danger/80">{error}</p>}

      {items.length > 0 ? (
        <div className="flex-1 min-h-0 overflow-y-auto">
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-2">
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setSelected(item)}
                  title={`${item.artStyle} · ${new Date(item.createdAt).toLocaleString()}`}
                  className="group block w-full overflow-hidden rounded-sm border border-border bg-surface-raised transition-all hover:border-accent/50 focus-visible:border-accent"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.thumbUrl}
                    alt={`${item.artStyle} character, seed ${item.seed}`}
                    loading="lazy"
                    decoding="async"
                    width={item.width || undefined}
                    height={item.height || undefined}
                    className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </button>
              </li>
            ))}
          </ul>
          {nextCursor && (
            <button
              type="button"
              onClick={loadMore}
              disabled={loading}
              className="mt-3 w-full rounded-sm border border-accent/10 py-2 text-[9px] font-bold uppercase tracking-[0.15em] text-accent/80 transition-all hover:bg-accent hover:text-accent-foreground disabled:opacity-40"
            >
              {loading ? "Loading..." : "Load more"}
            </button>
          )}
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex items-center justify-center rounded-sm border border-dashed border-border bg-surface-raised">
          <div className="flex flex-col items-center gap-2 text-muted">
            {loading ? <Loader2 size={20} className="animate-spin text-accent" /> : <ImageOff size={20} />}
            <span className="text-[10px] uppercase tracking-[0.15em]">
              {loading ? "Loading library..." : "Nothing saved yet"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
