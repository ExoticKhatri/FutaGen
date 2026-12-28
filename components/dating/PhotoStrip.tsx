import { memo, useState, type RefObject } from "react";
import { ImageOff } from "lucide-react";
import type { ProfilePhoto } from "@/types/dating";

/** The whole picture, never cropped; a heavily blurred copy of it fills whatever room is left around it. */
const Photo = memo(function Photo({ url, alt }: { url: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className="flex h-full items-center justify-center text-muted">
        <ImageOff size={20} />
        <span className="sr-only">Picture unavailable</span>
      </span>
    );
  }
  return (
    <>
      {/* Scaled up so the blur's soft edge stays outside the card. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt="" draggable={false} decoding="async" className="absolute inset-0 h-full w-full scale-125 object-cover blur-3xl brightness-75" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt={alt} draggable={false} decoding="async" onError={() => setFailed(true)} className="relative h-full w-full object-contain" />
    </>
  );
});

interface PhotoStripProps {
  ref: RefObject<HTMLDivElement | null>;
  name: string;
  photos: readonly ProfilePhoto[];
  /** Pictures up to this one are loaded; the rest keep their place empty. -1 loads none. */
  loadUpTo: number;
  onScroll: () => void;
}

/** One demon's pictures side by side, one per swipe. */
export default function PhotoStrip({ ref, name, photos, loadUpTo, onScroll }: PhotoStripProps) {
  return (
    <div
      ref={ref}
      data-photo-strip
      onScroll={onScroll}
      tabIndex={-1}
      className="flex h-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain outline-none"
    >
      {photos.map((photo, i) => (
        <div key={photo.id} className="relative h-full w-full shrink-0 overflow-hidden snap-start snap-always bg-surface">
          {i <= loadUpTo && <Photo url={photo.url} alt={`${name}, picture ${i + 1} of ${photos.length}`} />}
        </div>
      ))}
    </div>
  );
}
