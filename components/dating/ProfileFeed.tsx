import { useCallback, useEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useArrowKeys } from "@/hooks/dating/useArrowKeys";
import { useMouseSwipe } from "@/hooks/dating/useMouseSwipe";
import { useSnapPager } from "@/hooks/dating/useSnapPager";
import { useWheelSwipe } from "@/hooks/dating/useWheelSwipe";
import type { DatingProfile } from "@/types/dating";
import { FEED_FRAME, GLASS_BUTTON } from "./frame";
import ProfileCard from "./ProfileCard";
import ProfileDrawer from "./ProfileDrawer";

/** Older demons are asked for when this many are left. */
const NEAR_END = 3;

interface ProfileFeedProps {
  profiles: readonly DatingProfile[];
  onNearEnd: () => void;
}

/** The demons one under the other: up and down changes demon, sideways changes picture. */
export default function ProfileFeed({ profiles, onNearEnd }: ProfileFeedProps) {
  const { ref, page, onScroll, step } = useSnapPager("y");
  const [open, setOpen] = useState(false);
  const openDrawer = useCallback(() => setOpen(true), []);
  const closeDrawer = useCallback(() => setOpen(false), []);
  // With the drawer open, up and down scroll its text.
  useArrowKeys("y", step, !open);
  useMouseSwipe(ref);
  useWheelSwipe(ref, step);
  useEffect(() => {
    if (page >= profiles.length - NEAR_END) onNearEnd();
  }, [page, profiles.length, onNearEnd]);

  const shown = profiles[Math.min(page, profiles.length - 1)];

  return (
    <>
      {/* Her main picture lights the room around the card. On phones the card covers it all. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img key={shown.id} src={shown.photos[0].url} alt="" aria-hidden decoding="async" className="absolute inset-0 hidden h-full w-full scale-125 animate-glow-in object-cover opacity-35 blur-3xl roomy:block" />

      {/* Makes room for the drawer on wide screens. */}
      <div className={`relative w-full transition-[translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] roomy:w-auto ${open ? "roomy:lg:-translate-x-56" : ""}`}>
        <div
          ref={ref}
          role="region"
          aria-label="Profiles"
          onScroll={onScroll}
          tabIndex={-1}
          className={`${FEED_FRAME} cursor-grab snap-y snap-mandatory select-none overflow-y-auto overscroll-contain outline-none active:cursor-grabbing`}
        >
          {profiles.map((profile, i) => (
            <ProfileCard key={profile.id} profile={profile} active={i === page} near={Math.abs(i - page) <= 1} open={open && i === page} onOpen={openDrawer} />
          ))}
        </div>
        {profiles.length > 1 && (
          <div className="absolute left-full top-1/2 ml-4 hidden -translate-y-1/2 flex-col gap-2 roomy:flex">
            <button type="button" onClick={() => step(-1)} disabled={page === 0} aria-label="Previous demon" className={`${GLASS_BUTTON} flex size-11`}>
              <ChevronUp size={18} />
            </button>
            <button type="button" onClick={() => step(1)} disabled={page >= profiles.length - 1} aria-label="Next demon" className={`${GLASS_BUTTON} flex size-11`}>
              <ChevronDown size={18} />
            </button>
          </div>
        )}
      </div>

      <ProfileDrawer profile={shown} open={open} onClose={closeDrawer} />
    </>
  );
}
