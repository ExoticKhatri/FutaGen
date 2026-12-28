"use client";

import { useEffect, useRef } from "react";
import ScrollFade from "@/components/ui/layout/ScrollFade";
import type { FlowData } from "@/types/flow";
import FlowView from "./FlowView";
import ImageCarousel from "./ImageCarousel";

interface FlowTabProps {
  flow: FlowData;
  openImage: number | null;
  onOpenImage: (index: number | null) => void;
}

/** The run, phase by phase, with an opened image shown over it. */
export default function FlowTab({ flow, openImage, onOpenImage }: FlowTabProps) {
  const viewing = openImage !== null && openImage < flow.images.length;
  const rootRef = useRef<HTMLDivElement>(null);
  const lastOpened = useRef<number | null>(null);

  // Closing an image returns focus to its thumbnail, unless focus has already moved elsewhere (the dock).
  useEffect(() => {
    if (openImage === null && lastOpened.current !== null && document.activeElement === document.body) {
      rootRef.current?.querySelector<HTMLButtonElement>(`[data-image="${lastOpened.current}"]`)?.focus();
    }
    lastOpened.current = openImage;
  }, [openImage]);

  return (
    <div ref={rootRef} className="relative flex min-h-0 flex-1 flex-col">
      {/* Stays mounted under an open image, so cards and scroll position are as they were on return. */}
      <div inert={viewing} className={`flex min-h-0 flex-1 flex-col ${viewing ? "invisible" : ""}`}>
        {/* The negative margins cancel the panel's padding, so the fades sit at its edges. */}
        <ScrollFade frameClassName="-my-(--panel-pad)">
          <FlowView {...flow} onOpenImage={onOpenImage} />
        </ScrollFade>
      </div>
      {viewing && (
        <div className="absolute inset-0 flex animate-tab-in flex-col">
          <ImageCarousel images={flow.images} startIndex={openImage} onClose={() => onOpenImage(null)} />
        </div>
      )}
    </div>
  );
}
