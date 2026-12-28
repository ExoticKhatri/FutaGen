import { useArrowKeys } from "@/hooks/dating/useArrowKeys";
import { useMouseSwipe } from "@/hooks/dating/useMouseSwipe";
import { useSnapPager } from "@/hooks/dating/useSnapPager";
import { useWheelSwipe } from "@/hooks/dating/useWheelSwipe";
import type { DatingProfile } from "@/types/dating";
import { FEED_FRAME } from "./frame";
import ProfileCard from "./ProfileCard";

/** The demons one under the other: up and down changes demon, sideways changes picture. */
export default function ProfileFeed({ profiles }: { profiles: readonly DatingProfile[] }) {
  const { ref, page, onScroll, step } = useSnapPager("y");
  useArrowKeys("y", step);
  useMouseSwipe(ref);
  useWheelSwipe(ref, step);

  return (
    <div
      ref={ref}
      role="region"
      aria-label="Profiles"
      onScroll={onScroll}
      tabIndex={-1}
      className={`${FEED_FRAME} cursor-grab snap-y snap-mandatory select-none overflow-y-auto overflow-x-hidden overscroll-contain outline-none active:cursor-grabbing`}
    >
      {profiles.map((profile, i) => (
        <ProfileCard
          key={profile.id}
          profile={profile}
          active={i === page}
          near={Math.abs(i - page) <= 1}
        />
      ))}
    </div>
  );
}
