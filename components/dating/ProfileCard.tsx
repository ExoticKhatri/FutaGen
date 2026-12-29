import { memo } from "react";
import { ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import { useArrowKeys } from "@/hooks/dating/useArrowKeys";
import { useSnapPager } from "@/hooks/dating/useSnapPager";
import type { DatingProfile } from "@/types/dating";
import { GLASS_BUTTON } from "./frame";
import NameAge from "./NameAge";
import PhotoStrip from "./PhotoStrip";
import Tags from "./Tags";

interface ProfileCardProps {
  profile: DatingProfile;
  /** The one on screen. */
  active: boolean;
  /** On screen or next to it, so its picture has to be ready. */
  near: boolean;
  /** Her drawer is open. */
  open: boolean;
  /** Pass a stable function, or every swipe re-renders every card. */
  onOpen: () => void;
}

/** One demon, filling the feed: her pictures, and who she is on top of them. Her name opens the rest. */
// Memoised: a swipe changes two or three cards, not the whole feed.
export default memo(function ProfileCard({ profile, active, near, open, onOpen }: ProfileCardProps) {
  const { name, age, bio, photos, tags } = profile;
  const { ref, page, onScroll, step } = useSnapPager("x");
  useArrowKeys("x", step, active);

  return (
    <article aria-label={name} inert={!active} className="relative h-full snap-start snap-always overflow-hidden">
      <PhotoStrip
        ref={ref}
        name={name}
        photos={photos}
        // The next picture is only fetched ahead for the demon being looked at.
        loadUpTo={near ? page + (active ? 1 : 0) : -1}
        onScroll={onScroll}
      />

      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 flex gap-1 bg-linear-to-b from-black/50 to-transparent p-3 pb-10">
        {photos.map((photo, i) => (
          <span key={photo.id} className={`h-0.75 flex-1 rounded-full transition-colors ${i === page ? "bg-white" : "bg-white/30"}`} />
        ))}
      </div>
      <span role="status" className="sr-only">
        {active ? `${name}, picture ${page + 1} of ${photos.length}` : ""}
      </span>

      {/* For a mouse; a finger swipes. */}
      {page > 0 && (
        <button type="button" onClick={() => step(-1)} aria-label="Previous picture" className={`${GLASS_BUTTON} absolute left-3 top-1/2 hidden size-10 -translate-y-1/2 pointer-fine:flex`}>
          <ChevronLeft size={18} />
        </button>
      )}
      {page < photos.length - 1 && (
        <button type="button" onClick={() => step(1)} aria-label="Next picture" className={`${GLASS_BUTTON} absolute right-3 top-1/2 hidden size-10 -translate-y-1/2 pointer-fine:flex`}>
          <ChevronRight size={18} />
        </button>
      )}

      {/* Lets swipes through to the pictures. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 space-y-3 bg-linear-to-t from-black/95 via-black/65 to-transparent p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-28">
        <h2>
          <button
            type="button"
            onClick={onOpen}
            aria-haspopup="dialog"
            aria-expanded={open}
            className="group pointer-events-auto -mx-2 flex min-h-11 max-w-full items-center gap-2.5 rounded-xl px-2 text-left text-white outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          >
            <span className="min-w-0 text-3xl transition-colors group-hover:text-accent sm:text-4xl">
              <NameAge name={name} age={age} />
            </span>
            <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/40 transition-colors group-hover:border-accent/50 group-hover:text-accent">
              <ChevronUp size={15} />
            </span>
          </button>
        </h2>
        <Tags tags={tags} />
        <p className="line-clamp-3 text-sm leading-snug text-white/85">{bio}</p>
      </div>
    </article>
  );
});
