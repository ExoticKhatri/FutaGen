"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ICON_BUTTON } from "./parts";
import type { OutputImage } from "./OutputTab";

const HIDE_SCROLLBAR = "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

/**
 * One image at a time, swipeable: the slides are a native scroll-snap strip, so touch swiping,
 * trackpads and keyboard arrows work without any gesture code. Arrows and dots cover the mouse.
 * With a single image the controls disappear.
 */
export default function ImageCarousel({ images }: { images: OutputImage[] }) {
  const stripRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const many = images.length > 1;

  const goTo = (target: number) => {
    const strip = stripRef.current;
    if (!strip) return;
    const clamped = Math.max(0, Math.min(images.length - 1, target));
    strip.scrollTo({ left: clamped * strip.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="relative min-h-0 flex-1">
        <div
          ref={stripRef}
          tabIndex={many ? 0 : -1}
          aria-label="Generated images"
          onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") goTo(index - 1);
            if (e.key === "ArrowRight") goTo(index + 1);
          }}
          className={`flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-xl border border-border bg-surface-raised/60 ${HIDE_SCROLLBAR}`}
        >
          {images.map((image, i) => (
            <div key={i} className="flex h-full w-full shrink-0 snap-center items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`data:${image.mimeType};base64,${image.imageBase64}`}
                alt={`Generated character ${i + 1} of ${images.length}`}
                draggable={false}
                className="h-auto max-h-full w-auto max-w-full select-none object-contain"
              />
            </div>
          ))}
        </div>
        {many && (
          <>
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              disabled={index === 0}
              aria-label="Previous image"
              className={`${ICON_BUTTON} absolute left-2 top-1/2 -translate-y-1/2 bg-surface/80 backdrop-blur-sm`}
            >
              <ChevronLeft size={12} />
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              disabled={index === images.length - 1}
              aria-label="Next image"
              className={`${ICON_BUTTON} absolute right-2 top-1/2 -translate-y-1/2 bg-surface/80 backdrop-blur-sm`}
            >
              <ChevronRight size={12} />
            </button>
          </>
        )}
      </div>
      {many && (
        <div className="flex shrink-0 items-center justify-center gap-2">
          <div className="flex items-center gap-1.5">
            {images.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show image ${i + 1}`}
                aria-current={i === index}
                className={`h-1.5 rounded-full transition-all ${i === index ? "w-4 bg-accent" : "w-1.5 bg-border hover:bg-muted"}`}
              />
            ))}
          </div>
          <span className="font-mono text-[9px] text-muted">
            {index + 1}/{images.length}
          </span>
        </div>
      )}
    </div>
  );
}
