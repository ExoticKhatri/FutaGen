import { memo } from "react";
import { MapPin } from "lucide-react";
import { useArrowKeys } from "@/hooks/dating/useArrowKeys";
import { useSnapPager } from "@/hooks/dating/useSnapPager";
import type { DatingProfile } from "@/types/dating";
import PhotoStrip from "./PhotoStrip";

interface ProfileCardProps {
  profile: DatingProfile;
  /** The one on screen. */
  active: boolean;
  /** On screen or next to it, so its picture has to be ready. */
  near: boolean;
}

/** One demon, filling the feed: her pictures, and who she is on top of them. */
// Memoised: a swipe changes two or three cards, not the whole feed.
export default memo(function ProfileCard({ profile, active, near }: ProfileCardProps) {
  const { name, age, home, bio, interests, photos } = profile;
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
          <span key={photo.id} className={`h-0.5 flex-1 rounded-full transition-colors ${i === page ? "bg-white" : "bg-white/30"}`} />
        ))}
      </div>
      <span role="status" className="sr-only">
        {active ? `${name}, picture ${page + 1} of ${photos.length}` : ""}
      </span>

      {/* Lets swipes through to the pictures. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 via-black/60 to-transparent p-5 pt-28 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <h2 className="flex items-baseline gap-2.5 text-3xl font-bold tracking-tight text-white">
          <span className="truncate">{name}</span>
          <span className="font-mono text-lg font-normal text-white/70">{age}</span>
        </h2>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-white/70">
          <MapPin size={12} className="shrink-0" />
          {home}
        </p>
        <p className="mt-3 text-sm leading-snug text-white/90">{bio}</p>
        <ul aria-label="Interests" className="mt-3 flex flex-wrap gap-1.5">
          {interests.map((interest) => (
            <li key={interest} className="rounded-full border border-white/20 px-2.5 py-1 text-[11px] text-white/80">
              {interest}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
});
