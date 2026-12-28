"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import { ICON_BUTTON, TOUCH_AREA } from "@/utils/buttons";
import type { OutputImage } from "@/types/output";

/**
 * One image at a time, swipeable: the slides are a native scroll-snap strip, so touch swiping,
 * trackpads and keyboard arrows work without any gesture code. Arrows and dots cover the mouse.
 * With a single image the arrows and dots disappear. Escape closes it.
 */
interface ImageCarouselProps {
  images: OutputImage[];
  startIndex?: number;
  onClose: () => void;
}

const OVERLAY_BUTTON = `${ICON_BUTTON} ${TOUCH_AREA} absolute bg-surface/80 backdrop-blur-sm`;

export default function ImageCarousel({ images, startIndex = 0, onClose }: ImageCarouselProps) {
  const stripRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(startIndex);
  const many = images.length > 1;

  // Opens on the chosen image, with the keyboard arrows ready.
  useLayoutEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    strip.scrollLeft = startIndex * strip.clientWidth;
    strip.focus({ preventScroll: true });
  }, [startIndex]);

  const goTo = (target: number) => {
    const strip = stripRef.current;
    if (!strip) return;
    const clamped = Math.max(0, Math.min(images.length - 1, target));
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    strip.scrollTo({ left: clamped * strip.clientWidth, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <div onKeyDown={(e) => e.key === "Escape" && onClose()} className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="relative min-h-0 flex-1">
        <div
          ref={stripRef}
          tabIndex={many ? 0 : -1}
          role="group"
          aria-label="Generated images"
          onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          onKeyDown={(e) => {
            const step = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
            if (step === 0) return;
            // Without this the strip also scrolls on its own, on top of goTo.
            e.preventDefault();
            goTo(index + step);
          }}
          className="flex h-full snap-x snap-mandatory outline-none overflow-x-auto overscroll-x-contain rounded-xl border border-border bg-surface-raised/60"
        >
          {images.map((image, i) => (
            <div key={i} className="flex h-full w-full shrink-0 snap-center items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.src}
                alt={`Generated character ${i + 1} of ${images.length}`}
                draggable={false}
                className="h-auto max-h-full w-auto max-w-full select-none object-contain"
              />
            </div>
          ))}
        </div>
        <a
          href={images[index]?.src}
          download={`futagen-${index + 1}.${images[index]?.extension}`}
          title="Download image"
          aria-label="Download image"
          className={`${OVERLAY_BUTTON} right-2 top-2`}
        >
          <Download size={12} />
        </a>
        {many && (
          <>
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              disabled={index === 0}
              aria-label="Previous image"
              className={`${OVERLAY_BUTTON} left-2 top-1/2 -translate-y-1/2`}
            >
              <ChevronLeft size={12} />
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              disabled={index === images.length - 1}
              aria-label="Next image"
              className={`${OVERLAY_BUTTON} right-2 top-1/2 -translate-y-1/2`}
            >
              <ChevronRight size={12} />
            </button>
          </>
        )}
      </div>
      {many && (
        <div className="flex shrink-0 items-center justify-center gap-2">
          <div className="flex items-center">
            {images.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show image ${i + 1}`}
                aria-current={i === index}
                // The dot is small; the button around it is what gets pressed.
                className="group flex h-6 min-w-4 items-center justify-center px-1"
              >
                <span
                  className={`h-1.5 rounded-full transition-all ${i === index ? "w-4 bg-accent" : "w-1.5 bg-border group-hover:bg-muted"}`}
                />
              </button>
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
