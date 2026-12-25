"use client";

import { useState } from "react";
import { ImageOff, Library, Loader2, RefreshCw } from "lucide-react";
import type { LibraryItem } from "@/types/library";
import LibraryDetail from "./library/LibraryDetail";
import { useLibrary } from "./library/useLibrary";
import { Block, Empty, ICON_BUTTON, SectionTitle, TEXT_BUTTON } from "./parts";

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
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <SectionTitle
        icon={<Library size={12} />}
        aside={
          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <span className="font-mono text-[11px] text-muted">
                {items.length}
                {nextCursor ? "+" : ""}
              </span>
            )}
            <button type="button" onClick={refresh} disabled={loading} title="Refresh" aria-label="Refresh" className={ICON_BUTTON}>
              <RefreshCw size={11} className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        }
      >
        Library
      </SectionTitle>

      {error && (
        <Block label="Error" tone="danger">
          <p className="px-1 text-[11px] text-foreground/80">{error}</p>
        </Block>
      )}

      {items.length > 0 ? (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-2">
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setSelected(item)}
                  title={`${item.artStyle} · ${new Date(item.createdAt).toLocaleString()}`}
                  className="group block w-full overflow-hidden rounded-xl border border-border bg-surface-raised/60 transition-colors hover:border-accent/40 focus-visible:border-accent"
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
            <button type="button" onClick={loadMore} disabled={loading} className={`${TEXT_BUTTON} mt-3 w-full`}>
              {loading ? "Loading" : "Load more"}
            </button>
          )}
        </div>
      ) : (
        <Empty icon={loading ? <Loader2 size={18} className="animate-spin text-accent" /> : <ImageOff size={18} />}>
          {loading ? "Loading" : "Nothing saved yet"}
        </Empty>
      )}
    </div>
  );
}
