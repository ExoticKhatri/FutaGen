"use client";

import { useRef, useState } from "react";
import { AlertTriangle, ImageOff } from "lucide-react";
import type { LibraryItem } from "@/types/library";
import LibraryDetail from "./library/LibraryDetail";
import MasonryGrid, { MasonrySkeleton } from "./library/MasonryGrid";
import { useLibrary } from "./library/useLibrary";
import { Empty } from "./parts";

/** Every generated image that was saved to Cloudinary, newest first, as a masonry that fills the panel. */
export default function LibraryTab() {
  const { items, nextCursor, loading, error, loadMore, removeItem } = useLibrary();
  const [selected, setSelected] = useState<LibraryItem | null>(null);
  const scrollTopRef = useRef(0);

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

  if (items.length === 0) {
    if (loading) return <MasonrySkeleton />;
    return error ? (
      <Empty icon={<AlertTriangle size={18} className="text-danger" />}>{error}</Empty>
    ) : (
      <Empty icon={<ImageOff size={18} />}>Nothing saved yet</Empty>
    );
  }

  return (
    <>
      <MasonryGrid
        items={items}
        hasMore={nextCursor !== null}
        loading={loading}
        onLoadMore={loadMore}
        onOpen={setSelected}
        scrollTopRef={scrollTopRef}
      />
      {error && <p className="shrink-0 px-1 pt-2 text-center font-mono text-[11px] text-danger/80">{error}</p>}
    </>
  );
}
